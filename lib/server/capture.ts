/**
 * Capture engine: drives headless Chromium (Cloudflare Browser Rendering) to
 * render a URL, then produces a full-page PNG, a base-href-rewritten HTML
 * serialization, and extracted metadata. SSRF validation happens here before
 * any navigation.
 */
import type { Browser } from "@cloudflare/puppeteer";

import { getBrowser } from "@/lib/server/browser";
import { assertUrlAllowed, UrlNotAllowedError, isPrivateIp } from "@/lib/server/ssrf";
import { extractPageMeta, type PageMeta } from "@/lib/server/extract";
import { isIP } from "node:net";

export interface CaptureOptions {
  scale: 1 | 2 | 3;
  fullPage: boolean;
}

export interface CaptureOutput {
  url: string;
  png: Buffer;
  html: string;
  meta: PageMeta;
  /** Raster pixel dimensions, e.g. { width: 2880, height: 4620 }. */
  dimensions: { width: number; height: number };
}

export type CaptureErrorCode = "blocked" | "timeout" | "too_large" | "failed";

export class CaptureError extends Error {
  code: CaptureErrorCode;
  constructor(code: CaptureErrorCode, message: string) {
    super(message);
    this.name = "CaptureError";
    this.code = code;
  }
}

const VIEWPORT = { width: 1440, height: 900 };
const NAV_TIMEOUT = 30_000;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

// Cap concurrent captures — the free tier allows 3 concurrent browsers and a
// 10-minute/day budget, so keep this conservative.
let active = 0;
const MAX_CONCURRENT = 2;
const queue: Array<() => void> = [];

async function acquire(): Promise<void> {
  if (active < MAX_CONCURRENT) {
    active += 1;
    return;
  }
  await new Promise<void>((resolve) => queue.push(resolve));
  active += 1;
}

function release(): void {
  active -= 1;
  queue.shift()?.();
}

export async function capture(rawUrl: string, opts: CaptureOptions): Promise<CaptureOutput> {
  const url = await assertUrlAllowed(rawUrl);

  await acquire();
  let browser: Browser;
  try {
    browser = await getBrowser();
  } catch {
    release();
    throw new CaptureError("failed", "Couldn't start the capture engine.");
  }

  try {
    const page = await browser.newPage();
    await page.setViewport({ ...VIEWPORT, deviceScaleFactor: opts.scale });
    await page.setUserAgent(USER_AGENT);

    try {
      await page.goto(url, { waitUntil: "load", timeout: NAV_TIMEOUT });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (/timeout/i.test(message)) {
        throw new CaptureError("timeout", "The page took too long to load.");
      }
      throw new CaptureError("failed", "Couldn't load that page.");
    }

    // Redirect safety: re-validate the address we actually landed on.
    const finalUrl = page.url();
    const finalHost = new URL(finalUrl).hostname;
    if (isIP(finalHost) && isPrivateIp(finalHost)) {
      throw new CaptureError("blocked", "The page redirected to a private address.");
    }

    // Let web fonts settle and trigger lazy-loaded media before snapshotting.
    await page.evaluate(() => document.fonts?.ready).catch(() => {});
    await autoScroll(page);

    const meta = await extractPageMeta(page);

    // Inject a <base> so relative URLs in the saved HTML resolve against the
    // live origin (renders correctly while the source site is online).
    await page.evaluate((href: string) => {
      if (!document.querySelector("base")) {
        const base = document.createElement("base");
        base.href = href;
        document.head.insertBefore(base, document.head.firstChild);
      }
      return undefined;
    }, finalUrl);

    const html = await page.content();

    const dimensions = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
    }));

    let png: Buffer;
    try {
      const shot = await page.screenshot({ fullPage: opts.fullPage, type: "png" });
      png = Buffer.from(shot);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (/too large|maximum|16384/i.test(message)) {
        throw new CaptureError("too_large", "This page is too tall to capture as one image.");
      }
      throw new CaptureError("failed", "Couldn't render the screenshot.");
    }

    return {
      url: finalUrl,
      png,
      html,
      meta,
      dimensions: {
        width: Math.round(dimensions.width * opts.scale),
        height: Math.round((opts.fullPage ? dimensions.height : VIEWPORT.height) * opts.scale),
      },
    };
  } catch (err) {
    if (err instanceof CaptureError || err instanceof UrlNotAllowedError) throw err;
    throw new CaptureError("failed", "The capture failed unexpectedly.");
  } finally {
    await browser.close().catch(() => {});
    release();
  }
}

/** Scroll to the bottom in steps to trigger lazy content, then return to top. */
async function autoScroll(page: import("@cloudflare/puppeteer").Page): Promise<void> {
  await page
    .evaluate(async () => {
      await new Promise<void>((resolve) => {
        let total = 0;
        const step = 600;
        const maxScroll = 60_000; // safety cap against infinite-scroll feeds
        const timer = setInterval(() => {
          const { scrollHeight } = document.documentElement;
          window.scrollBy(0, step);
          total += step;
          if (total >= scrollHeight || total >= maxScroll) {
            clearInterval(timer);
            window.scrollTo(0, 0);
            resolve();
          }
        }, 80);
      });
    })
    .catch(() => {});
}
