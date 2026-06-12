/**
 * Pure URL helpers shared by client and server. No DOM or Node APIs so this
 * module is safe to import from both Route Handlers and "use client" code.
 */

/** Ensure a string is a usable URL with a protocol. */
export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/** Shallow validity check: parseable, has a dotted hostname. */
export function isValidUrl(input: string): boolean {
  try {
    const u = new URL(normalizeUrl(input));
    return Boolean(u.hostname) && u.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Hostname without a leading www., or a safe fallback. */
export function safeHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "page";
  }
}

/** Title-cased label derived from a URL's host, e.g. "Stripe". */
export function titleFromUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const base = host.split(".")[0];
    return base.charAt(0).toUpperCase() + base.slice(1);
  } catch {
    return "Captured Page";
  }
}
