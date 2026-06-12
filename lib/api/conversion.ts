/**
 * Client-side conversion API. Replaces the old mock `convertUrl` — this POSTs
 * to the real capture backend and returns the same `ConversionResult` shape,
 * so consuming components barely change.
 */
import type { ConversionResult, ExportFormat } from "@/lib/types";

export const FORMAT_LABELS: Record<ExportFormat, string> = {
  png: "PNG",
  jpeg: "JPEG",
  html: "HTML",
};

export interface ConvertOptions {
  scale: 1 | 2 | 3;
  fullPage: boolean;
}

export class ConversionError extends Error {}

export async function convertUrl(rawUrl: string, opts: ConvertOptions): Promise<ConversionResult> {
  let response: Response;
  try {
    response = await fetch("/api/convert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: rawUrl, scale: opts.scale, fullPage: opts.fullPage }),
    });
  } catch {
    throw new ConversionError("Couldn't reach the capture service.");
  }

  if (!response.ok) {
    let message = "Conversion failed.";
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // non-JSON error body — keep the generic message
    }
    throw new ConversionError(message);
  }

  return (await response.json()) as ConversionResult;
}
