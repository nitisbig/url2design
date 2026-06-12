/**
 * Disk-backed capture store under the OS temp dir.
 *
 * A module-level Map would NOT survive between the POST (capture) and the
 * follow-up GET (stream) in `next dev` — those are separate route modules and
 * HMR re-evaluates module singletons. Persisting to `os.tmpdir()` survives all
 * of that within the TTL. Entries are swept lazily on write.
 */
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile, readdir, stat, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import type { ExportFormat } from "@/lib/types";

const ROOT = path.join(os.tmpdir(), "url2design-captures");
const TTL_MS = 30 * 60 * 1000; // 30 minutes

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

export function createId(): string {
  return randomUUID();
}

function dirFor(id: string): string {
  // Guard against path traversal — ids are UUIDs, anything else is rejected.
  if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error("Invalid capture id");
  return path.join(ROOT, id);
}

const FILE_NAMES: Record<ExportFormat, string> = {
  png: "page.png",
  jpeg: "page.jpeg",
  html: "index.html",
};

export async function put(id: string, input: PutInput): Promise<void> {
  await sweep();
  const dir = dirFor(id);
  await mkdir(dir, { recursive: true });
  await Promise.all([
    writeFile(path.join(dir, FILE_NAMES.png), input.png),
    writeFile(path.join(dir, FILE_NAMES.html), input.html, "utf-8"),
    writeFile(path.join(dir, "meta.json"), JSON.stringify(input.meta), "utf-8"),
  ]);
}

export async function getFile(id: string, format: ExportFormat): Promise<Buffer | null> {
  const name = FILE_NAMES[format];
  if (!name) return null;
  try {
    return await readFile(path.join(dirFor(id), name));
  } catch {
    return null;
  }
}

export async function getMeta(id: string): Promise<CaptureMeta | null> {
  try {
    const raw = await readFile(path.join(dirFor(id), "meta.json"), "utf-8");
    return JSON.parse(raw) as CaptureMeta;
  } catch {
    return null;
  }
}

/** Remove capture directories older than the TTL. Best-effort. */
async function sweep(): Promise<void> {
  let entries: string[];
  try {
    entries = await readdir(ROOT);
  } catch {
    return; // ROOT doesn't exist yet — nothing to sweep
  }
  const now = Date.now();
  await Promise.all(
    entries.map(async (entry) => {
      const full = path.join(ROOT, entry);
      try {
        const info = await stat(full);
        if (now - info.mtimeMs > TTL_MS) {
          await rm(full, { recursive: true, force: true });
        }
      } catch {
        // ignore races / permission hiccups
      }
    })
  );
}
