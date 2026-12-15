import { ChatProviderError } from "./chat.types.js";

export const ensureOk = async (response: Response, label: string) => {
  if (response.ok) return;
  const body = await response.text().catch(() => "");
  throw new ChatProviderError(`${label} responded ${response.status}: ${body.slice(0, 500)}`);
};

export async function* readEventData(response: Response) {
  if (!response.body) return;
  let buffer = "";
  let data: string[] = [];
  for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line === "") {
        if (data.length) yield data.join("\n");
        data = [];
        continue;
      }
      if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
  }
  if (buffer.startsWith("data:")) data.push(buffer.slice(5).trimStart());
  if (data.length) yield data.join("\n");
}
