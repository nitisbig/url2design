import { NextResponse } from "next/server";

import { capture, CaptureError } from "@/lib/server/capture";
import { UrlNotAllowedError } from "@/lib/server/ssrf";
import * as store from "@/lib/server/capture-store";
import { generateDesignMd } from "@/lib/mock/design-md";
import { titleFromUrl } from "@/lib/url";
import type { AssetVariant, ConversionResult } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function coerceScale(value: unknown): 1 | 2 | 3 {
  return value === 1 || value === 3 ? value : 2;
}

export async function POST(request: Request) {
  let body: { url?: string; scale?: number; fullPage?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawUrl = (body.url ?? "").trim();
  if (!rawUrl) {
    return NextResponse.json({ error: "A URL is required." }, { status: 400 });
  }

  const scale = coerceScale(body.scale);
  const fullPage = body.fullPage !== false;

  try {
    const output = await capture(rawUrl, { scale, fullPage });

    const id = store.createId();
    const title = output.meta.title || titleFromUrl(output.url);
    const description =
      output.meta.description ||
      `A captured snapshot of ${title}, decomposed into reusable design assets and tokens.`;
    const createdAt = new Date().toISOString();

    await store.put(id, {
      png: output.png,
      html: output.html,
      meta: { url: output.url, title, createdAt },
    });

    const dimensions = `${output.dimensions.width} × ${output.dimensions.height}`;
    const assets: AssetVariant[] = [
      {
        format: "png",
        label: "PNG",
        size: formatBytes(output.png.length),
        dimensions,
        href: `/api/captures/${id}/png`,
      },
      {
        format: "html",
        label: "HTML",
        size: formatBytes(Buffer.byteLength(output.html, "utf-8")),
        href: `/api/captures/${id}/html`,
      },
    ];

    const result: ConversionResult = {
      url: output.url,
      title,
      description,
      palette: output.meta.palette,
      assets,
      designMd: generateDesignMd({ url: output.url, title, description, palette: output.meta.palette }),
      createdAt,
      captureId: id,
    };

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof UrlNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof CaptureError) {
      const status =
        err.code === "timeout" ? 504 : err.code === "too_large" ? 422 : err.code === "blocked" ? 400 : 502;
      return NextResponse.json({ error: err.message }, { status });
    }
    return NextResponse.json({ error: "Conversion failed." }, { status: 500 });
  }
}
