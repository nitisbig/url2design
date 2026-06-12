import type { ExportRecord } from "@/lib/types";

// URL helpers moved to lib/url.ts (shared client+server). Re-exported here so
// existing import sites keep working.
export { normalizeUrl, isValidUrl } from "@/lib/url";

/** Recent exports shown on the Export page (mock history — real persistence is a later phase). */
export const MOCK_EXPORTS: ExportRecord[] = [
  {
    id: "exp_01",
    url: "https://stripe.com",
    title: "Stripe",
    format: "png",
    size: "2.1 MB",
    status: "completed",
    createdAt: "2026-06-10T14:32:00.000Z",
  },
  {
    id: "exp_02",
    url: "https://linear.app",
    title: "Linear",
    format: "figma",
    size: "—",
    status: "completed",
    createdAt: "2026-06-10T11:08:00.000Z",
  },
  {
    id: "exp_03",
    url: "https://vercel.com",
    title: "Vercel",
    format: "design.md",
    size: "12 KB",
    status: "completed",
    createdAt: "2026-06-09T19:45:00.000Z",
  },
  {
    id: "exp_04",
    url: "https://notion.so",
    title: "Notion",
    format: "jpeg",
    size: "780 KB",
    status: "processing",
    createdAt: "2026-06-09T09:21:00.000Z",
  },
  {
    id: "exp_05",
    url: "https://figma.com",
    title: "Figma",
    format: "html",
    size: "96 KB",
    status: "failed",
    createdAt: "2026-06-08T16:03:00.000Z",
  },
];

/** Triggers a client-side download of arbitrary text content. */
export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
