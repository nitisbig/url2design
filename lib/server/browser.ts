/**
 * Headless Chromium via Cloudflare Browser Rendering.
 *
 * On Workers there is no local Chromium binary — we drive a remote browser
 * through the BROWSER binding using @cloudflare/puppeteer. Unlike the old
 * Playwright singleton, a browser here is launched per capture and closed in
 * the caller's `finally`: on the free tier you are billed for browser *time*,
 * so holding an idle session open would burn the daily 10-minute budget. The
 * launch itself is fast and the caller already caps concurrency.
 */
import puppeteer, { type Browser } from "@cloudflare/puppeteer";

import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Launch a remote Chromium instance bound to this account's BROWSER binding. */
export async function getBrowser(): Promise<Browser> {
  const { env } = getCloudflareContext();
  return puppeteer.launch(env.BROWSER);
}
