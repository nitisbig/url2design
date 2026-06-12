/**
 * Headless Chromium singleton. Launching Chromium is ~1s, so we reuse one
 * browser across requests. The instance is stashed on `globalThis` rather than
 * a module variable so that Next's dev HMR (which re-evaluates modules) reuses
 * the existing browser instead of leaking a new Chromium on every Fast Refresh.
 */
import { chromium, type Browser } from "playwright";

const globalForBrowser = globalThis as unknown as {
  __url2designBrowser?: Browser;
  __url2designBrowserPromise?: Promise<Browser>;
};

async function launch(): Promise<Browser> {
  const browser = await chromium.launch({
    headless: true,
    args: ["--disable-dev-shm-usage", "--no-sandbox"],
  });
  globalForBrowser.__url2designBrowser = browser;
  // If the browser dies, clear the cache so the next call relaunches.
  browser.on("disconnected", () => {
    globalForBrowser.__url2designBrowser = undefined;
    globalForBrowser.__url2designBrowserPromise = undefined;
  });
  return browser;
}

/** Get a connected Chromium instance, launching or relaunching as needed. */
export async function getBrowser(): Promise<Browser> {
  const existing = globalForBrowser.__url2designBrowser;
  if (existing && existing.isConnected()) return existing;

  // De-dupe concurrent launches so two simultaneous requests share one browser.
  if (!globalForBrowser.__url2designBrowserPromise) {
    globalForBrowser.__url2designBrowserPromise = launch().finally(() => {
      globalForBrowser.__url2designBrowserPromise = undefined;
    });
  }
  return globalForBrowser.__url2designBrowserPromise;
}
