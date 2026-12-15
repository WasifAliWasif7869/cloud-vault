import io
import json
import os
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path

import modal

APP_NAME = os.environ.get("MODAL_APP_NAME", "cloudvault")
MEDIA_WORKER_DIR = Path(__file__).resolve().parents[1] / "media-worker"
REMOTE_EVENT_PREFIX = "@@media-event "
REMOTE_INPUT = ["-protocol_whitelist", "https,tls,tcp"]
SAMPLE_RATE = 16000
IMAGE_BATCH_SIZE = 32
CAPTION_BATCH_SIZE = 16
CAPTION_MAX_TOKENS = 128
CAPTION_TASKS = {"caption": "<MORE_DETAILED_CAPTION>", "text": "<OCR>"}
MAX_VIDEO_CONTAINERS = 5
MAX_EMBED_CONTAINERS = 5
GPU_TYPES = ["T4", "L4"]

TEXT_MODEL = "BAAI/bge-m3"
VISION_MODEL = "openai/clip-vit-large-patch14"
SPEECH_MODEL = "openai/whisper-small"
CAPTION_MODEL = "florence-community/Florence-2-large"
VIDEO_MODEL = "Qwen/Qwen3.8-27B-FP8"
VIDEO_GPU = "H100"
VIDEO_WINDOW_SECONDS = 120
VIDEO_MAX_SECONDS = 60 * 60
VIDEO_LONG_SECONDS = 600
VIDEO_MIN_FRAMES = 4
VIDEO_FRAME_HEIGHT = 448
VIDEO_MAX_TOKENS = 2000
MAX_VIDEO_ANALYST_CONTAINERS = 2
VIDEO_WORK_DIR = "/tmp/video-analysis"

VIDEO_PROMPT = """You are cataloguing part of a video so people can find it later by searching for what happens in it.
This clip is {length:.0f} seconds long{position}. Speech heard in this clip, from a separate speech model (may be empty or imperfect):
{transcript}

Return JSON with:
- "summary": two or three sentences describing the clip.
- "timeline": consecutive entries covering the whole clip, split wherever something meaningfully changes. Each entry has "start" and "end" in seconds from the start of this clip and a one or two sentence "description".
- "on_screen_text": any text visible in the clip, exactly as written.
- "tags": 5 to 12 short search keywords.

Describe actions and motion (for example dancing, running, pouring), people by appearance and clothing (never guess names), animals, objects, setting, camera movement and mood.
Only describe what you can actually see or what the transcript says. If something is unclear, leave it out."""

MERGE_PROMPT = """These are descriptions of consecutive parts of one {duration:.0f} second video, in order:
{parts}

Return JSON with a "summary" of two to four sentences describing the whole video and 5 to 15 short search "tags"."""

VIDEO_SCHEMA = {
    "type": "object",
    "properties": {
        "summary": {"type": "string"},
        "timeline": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "start": {"type": "number"},
                    "end": {"type": "number"},
                    "description": {"type": "string"},
                },
                "required": ["start", "end", "description"],
            },
        },
        "on_screen_text": {"type": "array", "items": {"type": "string"}},
        "tags": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["summary", "timeline", "on_screen_text", "tags"],
}

MERGE_SCHEMA = {
    "type": "object",
    "properties": {"summary": {"type": "string"}, "tags": {"type": "array", "items": {"type": "string"}}},
    "required": ["summary", "tags"],
}

app = modal.App(APP_NAME)

r2_secret = modal.Secret.from_name(
    "cloudvault-r2",
    required_keys=[
        "CLOUDFLARE_R2_ACCESS_KEY_ID",
        "CLOUDFLARE_R2_SECRET_ACCESS_KEY",
        "CLOUDFLARE_R2_ENDPOINT",
        "CLOUDFLARE_R2_BUCKET_NAME",
    ],
)
progress_queue = modal.Queue.from_name("cloudvault-media-progress", create_if_missing=True)
models_volume = modal.Volume.from_name("cloudvault-models", create_if_missing=True)

media_image = (
    modal.Image.from_registry("node:24-slim", add_python="3.12")
    .apt_install("ffmpeg")
    .add_local_file(MEDIA_WORKER_DIR / "package.json", "/opt/media/package.json", copy=True)
    .add_local_file(MEDIA_WORKER_DIR / "package-lock.json", "/opt/media/package-lock.json", copy=True)
    .run_commands("cd /opt/media && npm ci --omit=dev && npm cache clean --force")
    .add_local_file(MEDIA_WORKER_DIR / "run-job.ts", "/opt/media/run-job.ts")
    .add_local_dir(MEDIA_WORKER_DIR / "src", "/opt/media/src")
)

embed_image = (
    modal.Image.debian_slim(python_version="3.12")
    .apt_install("ffmpeg")
    .uv_pip_install(
        "torch==2.8.0",
        "transformers==4.57.1",
        "sentence-transformers==5.1.2",
        "pillow==11.3.0",
        "numpy==2.3.4",
        "silero-vad==6.3",
    )
    .env({"HF_HOME": "/models/huggingface"})
)

video_image = (
    modal.Image.debian_slim(python_version="3.12")
    .apt_install("ffmpeg")
    .uv_pip_install("vllm==0.35.0")
    .env({"HF_HOME": "/models/huggingface", "VLLM_CACHE_ROOT": "/models/vllm", "TORCHINDUCTOR_COMPILE_THREADS": "1"})
)


def run_process(args):
    result = subprocess.run(args, capture_output=True)
    if result.returncode != 0:
        stderr = result.stderr.decode(errors="replace")[-2000:]
        raise RuntimeError(f"{args[0]} exited with code {result.returncode}: {stderr}")
    return result.stdout


@app.function(
    image=media_image,
    gpu=GPU_TYPES,
    cpu=4.0,
    memory=4096,
    secrets=[r2_secret],
    timeout=3 * 60 * 60,
    retries=0,
    scaledown_window=2,
    max_containers=MAX_VIDEO_CONTAINERS,
)
def process_video(job, progress_key):
    child = subprocess.Popen(
        ["node", "/opt/media/run-job.ts"],
        cwd="/opt/media",
        env={**os.environ, "MEDIA_JOB": json.dumps(job), "MEDIA_VIDEO_ENCODER": "nvenc"},
        stdout=subprocess.PIPE,
        text=True,
    )
    outcome = None
    for line in child.stdout:
        if not line.startswith(REMOTE_EVENT_PREFIX):
            print(line, end="")
            continue
        event = json.loads(line[len(REMOTE_EVENT_PREFIX):])
        if event["type"] == "progress":
            progress_queue.put(event["percent"], partition=progress_key)
        else:
            outcome = event
    exit_code = child.wait()
    if outcome is None:
        return {"type": "error", "message": f"run-job exited with code {exit_code}", "unrecoverable": False}
    return outcome


@app.cls(
    image=embed_image,
    gpu=GPU_TYPES,
    cpu=4.0,
    memory=8192,
    volumes={"/models": models_volume},
    timeout=60 * 60,
    retries=0,
    scaledown_window=2,
    max_containers=MAX_EMBED_CONTAINERS,
    enable_memory_snapshot=True,
)
class Embedder:
    @modal.enter(snap=True)
    def load_models(self):
        import torch
        from sentence_transformers import SentenceTransformer
        from silero_vad import load_silero_vad
        from transformers import (
            AutoModelForSpeechSeq2Seq,
            AutoProcessor,
            CLIPImageProcessor,
            CLIPTextModelWithProjection,
            CLIPTokenizer,
            CLIPVisionModelWithProjection,
            Florence2ForConditionalGeneration,
        )

        started = time.perf_counter()
        self.text = SentenceTransformer(TEXT_MODEL, device="cpu", model_kwargs={"dtype": torch.float16})
        self.clip_processor = CLIPImageProcessor.from_pretrained(VISION_MODEL)
        self.clip = CLIPVisionModelWithProjection.from_pretrained(VISION_MODEL, dtype=torch.float16).eval()
        self.clip_tokenizer = CLIPTokenizer.from_pretrained(VISION_MODEL)
        self.clip_text = CLIPTextModelWithProjection.from_pretrained(VISION_MODEL, dtype=torch.float16).eval()
        self.speech_processor = AutoProcessor.from_pretrained(SPEECH_MODEL)
        self.speech_model = AutoModelForSpeechSeq2Seq.from_pretrained(SPEECH_MODEL, dtype=torch.float16).eval()
        self.vad = load_silero_vad()
        self.caption_processor = AutoProcessor.from_pretrained(CAPTION_MODEL)
        self.caption_model = Florence2ForConditionalGeneration.from_pretrained(
            CAPTION_MODEL, dtype=torch.float16
        ).eval()
        models_volume.commit()
        print(f"models loaded into memory for snapshot in {time.perf_counter() - started:.2f}s")

    @modal.enter(snap=False)
    def move_to_gpu(self):
        import torch
        from transformers import pipeline

        started = time.perf_counter()
        self.text.to("cuda")
        self.clip.to("cuda")
        self.clip_text.to("cuda")
        self.caption_model.to("cuda")
        self.speech = pipeline(
            "automatic-speech-recognition",
            model=self.speech_model.to("cuda"),
            tokenizer=self.speech_processor.tokenizer,
            feature_extractor=self.speech_processor.feature_extractor,
            dtype=torch.float16,
            device="cuda",
        )
        torch.cuda.synchronize()
        print(f"models moved to GPU in {time.perf_counter() - started:.2f}s")

    def embed_images(self, images):
        import torch

        vectors = []
        for start in range(0, len(images), IMAGE_BATCH_SIZE):
            inputs = self.clip_processor(images=images[start : start + IMAGE_BATCH_SIZE], return_tensors="pt")
            with torch.no_grad():
                embeds = self.clip(pixel_values=inputs["pixel_values"].to("cuda", torch.float16)).image_embeds
            vectors.extend(torch.nn.functional.normalize(embeds.float(), dim=-1).tolist())
        return vectors

    def describe_images(self, images):
        import torch

        descriptions = [{} for _ in images]
        for start in range(0, len(images), CAPTION_BATCH_SIZE):
            batch = images[start : start + CAPTION_BATCH_SIZE]
            for field, task in CAPTION_TASKS.items():
                inputs = self.caption_processor(text=[task] * len(batch), images=batch, return_tensors="pt").to(
                    "cuda", torch.float16
                )
                with torch.no_grad():
                    ids = self.caption_model.generate(
                        input_ids=inputs["input_ids"],
                        pixel_values=inputs["pixel_values"],
                        max_new_tokens=CAPTION_MAX_TOKENS,
                        num_beams=1,
                        do_sample=False,
                    )
                outputs = self.caption_processor.batch_decode(ids, skip_special_tokens=False)
                for offset, (output, image) in enumerate(zip(outputs, batch)):
                    parsed = self.caption_processor.post_process_generation(
                        output.replace("<pad>", ""), task=task, image_size=image.size
                    )
                    descriptions[start + offset][field] = parsed[task].strip()
        return descriptions

    @modal.method()
    def embed_texts(self, texts):
        started = time.perf_counter()
        vectors = self.text.encode(texts, batch_size=32, normalize_embeddings=True, convert_to_numpy=True)
        print(f"embed_texts: {len(texts)} texts in {time.perf_counter() - started:.2f}s")
        return vectors.astype("float32").tolist()

    @modal.method()
    def embed_query(self, query, visual_prompts):
        import torch

        started = time.perf_counter()
        text = self.text.encode([query], normalize_embeddings=True, convert_to_numpy=True)[0]
        inputs = self.clip_tokenizer(visual_prompts, padding=True, truncation=True, return_tensors="pt").to("cuda")
        with torch.no_grad():
            embeds = self.clip_text(**inputs).text_embeds
        visual = torch.nn.functional.normalize(embeds.float(), dim=-1)
        print(f"embed_query: {time.perf_counter() - started:.3f}s")
        return {"text": text.astype("float32").tolist(), "visual": visual.tolist()}

    @modal.method()
    def embed_image(self, url):
        from PIL import Image

        with urllib.request.urlopen(url) as response:
            image = Image.open(io.BytesIO(response.read())).convert("RGB")
        started = time.perf_counter()
        vector = self.embed_images([image])[0]
        embedded = time.perf_counter()
        description = self.describe_images([image])[0]
        print(f"embed_image: embed {embedded - started:.2f}s, describe {time.perf_counter() - embedded:.2f}s")
        return {"vector": vector, **description}

    @modal.method()
    def embed_keyframes(self, url, scene_threshold, min_gap_seconds, fallback_seconds, max_frames):
        from PIL import Image

        since_last = "t-prev_selected_t"
        select = "+".join(
            [
                "isnan(prev_selected_t)",
                f"gte({since_last}\\,{fallback_seconds})",
                f"gt(scene\\,{scene_threshold})*gte({since_last}\\,{min_gap_seconds})",
            ]
        )

        def extract(directory, decoder_args):
            run_process(
                [
                    "ffmpeg",
                    "-loglevel",
                    "error",
                    *decoder_args,
                    *REMOTE_INPUT,
                    "-i",
                    url,
                    "-vf",
                    f"scale=-2:336,select='{select}'",
                    "-fps_mode",
                    "passthrough",
                    "-enc_time_base",
                    "1:1000",
                    "-frame_pts",
                    "1",
                    "-frames:v",
                    str(max_frames),
                    os.path.join(directory, "%d.png"),
                ]
            )

        with tempfile.TemporaryDirectory() as directory:
            started = time.perf_counter()
            decoder = "gpu"
            try:
                extract(directory, ["-hwaccel", "cuda"])
            except RuntimeError as error:
                print(f"GPU keyframe decode failed, retrying on CPU: {str(error)[:300]}")
                for file in os.listdir(directory):
                    os.remove(os.path.join(directory, file))
                decoder = "cpu"
                extract(directory, [])
            extracted = time.perf_counter()
            files = sorted((file for file in os.listdir(directory) if file.endswith(".png")), key=lambda file: int(file[:-4]))
            images = [Image.open(os.path.join(directory, file)).convert("RGB") for file in files]
            vectors = self.embed_images(images) if images else []
            embedded = time.perf_counter()
        print(
            f"keyframes: {len(files)} frames, decoder={decoder}, "
            f"extract {extracted - started:.2f}s, embed {embedded - extracted:.2f}s"
        )
        return [{"timestamp": int(file[:-4]) / 1000, "vector": vector} for file, vector in zip(files, vectors)]

    @modal.method()
    def transcribe(self, url):
        import numpy
        import torch
        from silero_vad import get_speech_timestamps

        started = time.perf_counter()
        pcm = run_process(
            ["ffmpeg", "-loglevel", "error", *REMOTE_INPUT, "-i", url, "-vn", "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "f32le", "pipe:1"]
        )
        samples = numpy.frombuffer(pcm, dtype=numpy.float32).copy()
        if not samples.size:
            return []
        decoded = time.perf_counter()
        speech = get_speech_timestamps(torch.from_numpy(samples), self.vad, sampling_rate=SAMPLE_RATE, return_seconds=True)
        detected = time.perf_counter()
        if not speech:
            print(f"transcribe: {samples.size / SAMPLE_RATE:.1f}s audio, no speech detected in {detected - decoded:.2f}s")
            return []
        output = self.speech(
            {"raw": samples, "sampling_rate": SAMPLE_RATE},
            chunk_length_s=30,
            stride_length_s=5,
            return_timestamps=True,
            batch_size=16,
        )
        segments = []
        for chunk in output.get("chunks", []):
            start, end = chunk["timestamp"]
            text = chunk["text"].strip()
            end = end if end is not None else start
            if text and start is not None and any(min(end, region["end"]) > max(start, region["start"]) for region in speech):
                segments.append({"start": start, "end": end, "text": text})
        print(
            f"transcribe: {samples.size / SAMPLE_RATE:.1f}s audio, {len(segments)} segments, "
            f"decode {decoded - started:.2f}s, vad {detected - decoded:.2f}s, transcribe {time.perf_counter() - detected:.2f}s"
        )
        return segments


def clock(seconds):
    whole = max(0, round(seconds))
    return f"{whole // 60}:{whole % 60:02d}"


def unique(values):
    kept = {}
    for value in values:
        if value and value.lower() not in kept:
            kept[value.lower()] = value
    return list(kept.values())


def video_windows(duration):
    windows = []
    start = 0
    while not windows or duration - start > 0.5:
        windows.append((start, min(VIDEO_WINDOW_SECONDS, duration - start)))
        start += VIDEO_WINDOW_SECONDS
    return windows


@app.cls(
    image=video_image,
    gpu=VIDEO_GPU,
    cpu=4.0,
    memory=65536,
    volumes={"/models": models_volume},
    timeout=2 * 60 * 60,
    retries=0,
    scaledown_window=2,
    max_containers=MAX_VIDEO_ANALYST_CONTAINERS,
    enable_memory_snapshot=True,
    experimental_options={"enable_gpu_snapshot": True},
)
class VideoAnalyst:
    @modal.enter(snap=True)
    def load_model(self):
        from vllm import LLM

        os.makedirs(VIDEO_WORK_DIR, exist_ok=True)
        started = time.perf_counter()
        self.llm = LLM(
            model=VIDEO_MODEL,
            max_model_len=65536,
            limit_mm_per_prompt={"video": 1, "image": 0},
            media_io_kwargs={"video": {"num_frames": -1}},
            allowed_local_media_path=VIDEO_WORK_DIR,
            gpu_memory_utilization=0.9,
            max_num_seqs=8,
            enable_sleep_mode=True,
        )
        loaded = time.perf_counter()
        self.warm_up()
        self.llm.sleep(level=1)
        models_volume.commit()
        print(
            f"video model loaded in {loaded - started:.2f}s, "
            f"warmed up and put to sleep for snapshot in {time.perf_counter() - loaded:.2f}s"
        )

    @modal.enter(snap=False)
    def wake_up(self):
        started = time.perf_counter()
        self.llm.wake_up()
        print(f"video model woken up in {time.perf_counter() - started:.2f}s")

    def warm_up(self):
        with tempfile.TemporaryDirectory(dir=VIDEO_WORK_DIR) as directory:
            clip = os.path.join(directory, "warmup.mp4")
            run_process(
                [
                    "ffmpeg",
                    "-loglevel",
                    "error",
                    "-f",
                    "lavfi",
                    "-i",
                    f"testsrc=duration={VIDEO_MIN_FRAMES}:rate=1:size=640x{VIDEO_FRAME_HEIGHT}",
                    "-c:v",
                    "libx264",
                    clip,
                ]
            )
            prompt = VIDEO_PROMPT.format(length=VIDEO_MIN_FRAMES, position="", transcript="(no speech)")
            self.generate(
                [
                    [
                        {
                            "role": "user",
                            "content": [
                                {"type": "video_url", "video_url": {"url": f"file://{clip}"}},
                                {"type": "text", "text": prompt},
                            ],
                        }
                    ]
                ],
                VIDEO_SCHEMA,
            )
            self.generate([[{"role": "user", "content": MERGE_PROMPT.format(duration=0, parts="")}]], MERGE_SCHEMA)

    def generate(self, prompts, schema):
        from vllm import SamplingParams
        from vllm.sampling_params import StructuredOutputsParams

        params = SamplingParams(
            temperature=0.3,
            top_p=0.8,
            top_k=20,
            presence_penalty=1.0,
            max_tokens=VIDEO_MAX_TOKENS,
            structured_outputs=StructuredOutputsParams(json=schema),
        )
        outputs = self.llm.chat(
            prompts,
            params,
            chat_template_kwargs={"enable_thinking": False},
            mm_processor_kwargs={"do_sample_frames": False},
        )
        return [json.loads(output.outputs[0].text) for output in outputs]

    def prepare_clip(self, url, directory, start, length):
        fps = max(2 if length <= VIDEO_LONG_SECONDS else 1, VIDEO_MIN_FRAMES / max(length, 0.5))
        path = os.path.join(directory, f"{start:.0f}.mp4")
        run_process(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-ss",
                str(start),
                "-t",
                str(length),
                *REMOTE_INPUT,
                "-i",
                url,
                "-an",
                "-vf",
                f"fps={fps},scale=-2:'min({VIDEO_FRAME_HEIGHT},ih)'",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-crf",
                "18",
                path,
            ]
        )
        return path

    @modal.method()
    def analyze_video(self, url, duration, transcript):
        started = time.perf_counter()
        duration = min(duration, VIDEO_MAX_SECONDS)
        windows = video_windows(duration)
        with tempfile.TemporaryDirectory(dir=VIDEO_WORK_DIR) as directory:
            prompts = []
            for start, length in windows:
                speech = "\n".join(
                    f"[{clock(segment['start'] - start)}] {segment['text']}"
                    for segment in transcript
                    if start <= segment["start"] < start + length
                )
                position = f", starting at {clock(start)} of a {clock(duration)} video" if len(windows) > 1 else ""
                prompt = VIDEO_PROMPT.format(length=length, position=position, transcript=speech or "(no speech)")
                clip = self.prepare_clip(url, directory, start, length)
                prompts.append(
                    [
                        {
                            "role": "user",
                            "content": [
                                {"type": "video_url", "video_url": {"url": f"file://{clip}"}},
                                {"type": "text", "text": prompt},
                            ],
                        }
                    ]
                )
            prepared = time.perf_counter()
            parts = self.generate(prompts, VIDEO_SCHEMA)

        timeline = []
        for (offset, length), part in zip(windows, parts):
            for entry in sorted(part["timeline"], key=lambda entry: entry["start"]):
                start = min(max(entry["start"], 0), length)
                end = min(max(entry["end"], start), length)
                if entry["description"].strip():
                    timeline.append(
                        {"start": offset + start, "end": offset + end, "description": entry["description"].strip()}
                    )

        summary = parts[0]["summary"].strip()
        tags = unique(tag.strip() for part in parts for tag in part["tags"])
        if len(parts) > 1:
            listing = "\n".join(
                f"{clock(offset)}–{clock(offset + length)}: {part['summary']}" for (offset, length), part in zip(windows, parts)
            )
            merged = self.generate(
                [[{"role": "user", "content": MERGE_PROMPT.format(duration=duration, parts=listing)}]], MERGE_SCHEMA
            )[0]
            summary = merged["summary"].strip()
            tags = unique([*(tag.strip() for tag in merged["tags"]), *tags])

        print(
            f"analyze_video: {duration:.1f}s video, {len(windows)} windows, {len(timeline)} scenes, "
            f"prepare {prepared - started:.2f}s, analyze {time.perf_counter() - prepared:.2f}s"
        )
        return {
            "summary": summary,
            "timeline": timeline,
            "onScreenText": unique(text.strip() for part in parts for text in part["on_screen_text"]),
            "tags": tags,
        }
