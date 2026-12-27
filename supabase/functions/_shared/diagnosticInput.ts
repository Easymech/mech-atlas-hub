import { z } from "npm:zod@3";
import { Buffer } from "node:buffer";

export const diagnosisBodySchema = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().max(20000),
    images: z.array(z.string().max(4096)).max(4).optional(),
  }).strict()).min(1).max(60),
  mode: z.enum(["offline", "premium"]).optional(),
}).strict();

export const ocrBodySchema = z.object({ imageUrl: z.string().min(1).max(4096) }).strict();

/** Accept only this caller's private diagnostic object on this project's storage host. */
export function diagnosticImagePath(raw: string, projectUrl: string, userId: string): string {
  let path = raw;
  if (raw.includes(":") || raw.startsWith("/")) {
    const url = new URL(raw);
    const project = new URL(projectUrl);
    const prefix = "/storage/v1/object/sign/diagnostic-images/";
    if (url.protocol !== "https:" || url.origin !== project.origin || url.username || url.password || !url.pathname.startsWith(prefix)) {
      throw new Error("Imagem fora do armazenamento autorizado.");
    }
    path = decodeURIComponent(url.pathname.slice(prefix.length));
  }
  const segments = path.split("/");
  if (segments.length < 2 || segments[0] !== userId || segments.some(s => !s || s === "." || s === ".." || /[\\\u0000-\u001f]/.test(s))) {
    throw new Error("Imagem fora da sua pasta.");
  }
  return path;
}

export async function authorizeDiagnosticImage(raw: string, projectUrl: string, userId: string, client: any): Promise<string> {
  const path = diagnosticImagePath(raw, projectUrl, userId);
  // Download under the caller's token; no public or signed bearer link is issued.
  const { data, error } = await client.storage.from("diagnostic-images").download(path);
  if (error || !data || data.size > 10 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif)$/.test(data.type)) {
    throw new Error("Imagem não autorizada ou indisponível.");
  }
  return `data:${data.type};base64,${Buffer.from(await data.arrayBuffer()).toString("base64")}`;
}