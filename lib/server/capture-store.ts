/**
 * R2-backed capture store.
 *
 * On Workers there is no writable filesystem, so capture blobs live in the
 * CAPTURES R2 bucket instead of os.tmpdir(). Objects are keyed by
 * `{id}/{filename}` and expired by a 1-day bucket lifecycle rule (configured
 * out-of-band), so there is no in-code sweep.
 */
import { randomUUID } from "node:crypto";

import { getCloudflareContext } from "@opennextjs/cloudflare";

import type { ExportFormat } from "@/lib/types";

export interface CaptureMeta {
  url: string;
  title: string;
  createdAt: string;
}

interface PutInput {
  png: Buffer;
  html: string;
  meta: CaptureMeta;
}

const FILE_NAMES: Record<ExportFormat, string> = {
  png: "page.png",
  jpeg: "page.jpeg",
  html: "index.html",
};

export function createId(): string {
  return randomUUID();
}

function bucket() {
  return getCloudflareContext().env.CAPTURES;
}

/** Build an object key, rejecting anything that isn't a UUID (path-traversal guard). */
function keyFor(id: string, name: string): string {
  if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error("Invalid capture id");
  return `${id}/${name}`;
}

export async function put(id: string, input: PutInput): Promise<void> {
  const b = bucket();
  await Promise.all([
    b.put(keyFor(id, FILE_NAMES.png), input.png, {
      httpMetadata: { contentType: "image/png" },
    }),
    b.put(keyFor(id, FILE_NAMES.html), input.html, {
      httpMetadata: { contentType: "text/html; charset=utf-8" },
    }),
    b.put(keyFor(id, "meta.json"), JSON.stringify(input.meta), {
      httpMetadata: { contentType: "application/json" },
    }),
  ]);
}

export async function getFile(id: string, format: ExportFormat): Promise<Buffer | null> {
  const name = FILE_NAMES[format];
  if (!name) return null;
  const obj = await bucket().get(keyFor(id, name));
  if (!obj) return null;
  return Buffer.from(await obj.arrayBuffer());
}

export async function getMeta(id: string): Promise<CaptureMeta | null> {
  const obj = await bucket().get(keyFor(id, "meta.json"));
  if (!obj) return null;
  try {
    return JSON.parse(await obj.text()) as CaptureMeta;
  } catch {
    return null;
  }
}
