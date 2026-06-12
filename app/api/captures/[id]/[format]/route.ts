import * as store from "@/lib/server/capture-store";
import { safeHost } from "@/lib/url";
import type { ExportFormat } from "@/lib/types";

export const runtime = "nodejs";

const CONTENT_TYPE: Record<string, string> = {
  png: "image/png",
  html: "text/html; charset=utf-8",
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; format: string }> }
) {
  const { id, format } = await params;

  if (format !== "png" && format !== "html") {
    return new Response("Unsupported format", { status: 400 });
  }

  let buffer: Buffer | null;
  try {
    buffer = await store.getFile(id, format as ExportFormat);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!buffer) {
    return new Response("Capture expired or not found", { status: 404 });
  }

  const headers = new Headers({
    "Content-Type": CONTENT_TYPE[format],
    "Content-Length": String(buffer.length),
    "Cache-Control": "no-store",
  });

  const url = new URL(request.url);
  if (url.searchParams.get("download") === "1") {
    const meta = await store.getMeta(id);
    const host = meta ? safeHost(meta.url) : "page";
    headers.set("Content-Disposition", `attachment; filename="${host}.${format}"`);
  }

  return new Response(new Uint8Array(buffer), { headers });
}
