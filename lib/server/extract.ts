/**
 * In-page extraction of lightweight design tokens: title, description, and a
 * dominant-color palette. Runs entirely inside the page via `page.evaluate`,
 * so the callback below executes in the browser, not Node.
 */
import type { Page } from "@cloudflare/puppeteer";

export interface PageMeta {
  title: string;
  description: string;
  palette: string[];
}

export async function extractPageMeta(page: Page): Promise<PageMeta> {
  return page.evaluate(() => {
    const toHex = (color: string): string | null => {
      const m = color.match(/rgba?\(([^)]+)\)/i);
      if (!m) return null;
      const parts = m[1].split(",").map((p) => parseFloat(p.trim()));
      const [r, g, b, a = 1] = parts;
      if (a === 0) return null; // fully transparent — ignore
      const hex = (n: number) =>
        Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
      return `#${hex(r)}${hex(g)}${hex(b)}`.toUpperCase();
    };

    const counts = new Map<string, number>();
    const bump = (hex: string | null) => {
      if (!hex) return;
      counts.set(hex, (counts.get(hex) ?? 0) + 1);
    };

    // Sample a bounded set of visible elements for background + text colors.
    const elements = Array.from(document.querySelectorAll<HTMLElement>("body *")).slice(0, 4000);
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) continue;
      const style = getComputedStyle(el);
      bump(toHex(style.backgroundColor));
      bump(toHex(style.color));
    }

    const palette = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([hex]) => hex)
      .slice(0, 5);

    const metaContent = (selector: string): string => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      return el?.content?.trim() ?? "";
    };

    const description =
      metaContent('meta[name="description"]') ||
      metaContent('meta[property="og:description"]') ||
      "";

    return {
      title: (document.title || "").trim(),
      description,
      palette,
    };
  });
}
