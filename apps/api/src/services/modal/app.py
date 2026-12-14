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
SAMPLE_RATE = 16000
IMAGE_BATCH_SIZE = 32
MAX_VIDEO_CONTAINERS = 5
MAX_EMBED_CONTAINERS = 5
GPU_TYPES = ["T4", "L4"]

TEXT_MODEL = "BAAI/bge-m3"
VISION_MODEL = "openai/clip-vit-large-patch14"
SPEECH_MODEL = "openai/whisper-small"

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
        return self.embed_images([image])[0]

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
            ["ffmpeg", "-loglevel", "error", "-i", url, "-vn", "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "f32le", "pipe:1"]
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
