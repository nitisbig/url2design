/**
 * SSRF protection for fetching arbitrary, user-supplied URLs.
 *
 * The capturer drives a real browser to whatever URL a user types, so it must
 * never be pointed at internal infrastructure. We resolve the hostname and
 * reject if ANY resolved address is private/loopback/link-local — validating
 * the hostname string alone is insufficient (decimal IPs, *.localtest.me,
 * and DNS rebinding all bypass it).
 */
import { isIP } from "node:net";

import { normalizeUrl } from "@/lib/url";

/**
 * Resolve a hostname to its A/AAAA records via DNS-over-HTTPS.
 *
 * The Workers runtime has no node:dns, so we query Cloudflare's 1.1.1.1 DoH
 * JSON endpoint instead. Returns the list of resolved IP literals; an empty
 * list means the name didn't resolve (callers treat that as unsafe).
 */
async function resolveHost(host: string): Promise<string[]> {
  const query = async (type: "A" | "AAAA"): Promise<string[]> => {
    const res = await fetch(
      `https://1.1.1.1/dns-query?name=${encodeURIComponent(host)}&type=${type}`,
      { headers: { accept: "application/dns-json" } }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { Answer?: Array<{ type: number; data: string }> };
    // RR type 1 = A, 28 = AAAA. Ignore CNAME/other intermediate records.
    const wanted = type === "A" ? 1 : 28;
    return (data.Answer ?? []).filter((a) => a.type === wanted).map((a) => a.data);
  };

  const [v4, v6] = await Promise.all([query("A"), query("AAAA")]);
  return [...v4, ...v6];
}

export class UrlNotAllowedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UrlNotAllowedError";
  }
}

/** True if an IPv4/IPv6 literal falls in a range we must never fetch. */
export function isPrivateIp(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return isPrivateIpv4(ip);
  if (family === 6) return isPrivateIpv6(ip);
  return true; // not a valid IP literal — treat as unsafe
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8 "this host"
  if (a === 10) return true; // private
  if (a === 127) return true; // loopback
  if (a === 169 && b === 254) return true; // link-local
  if (a === 172 && b >= 16 && b <= 31) return true; // private
  if (a === 192 && b === 168) return true; // private
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking 198.18/15
  if (a >= 224) return true; // multicast + reserved (224.0.0.0/4, 240.0.0.0/4)
  return false;
}

function isPrivateIpv6(ip: string): boolean {
  const addr = ip.toLowerCase();
  if (addr === "::1" || addr === "::") return true; // loopback / unspecified
  // IPv4-mapped (::ffff:a.b.c.d) — delegate to the v4 check.
  const mapped = addr.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIpv4(mapped[1]);
  if (addr.startsWith("fe80")) return true; // link-local
  if (addr.startsWith("fc") || addr.startsWith("fd")) return true; // unique local fc00::/7
  if (addr.startsWith("ff")) return true; // multicast
  return false;
}

/**
 * Validate a user-supplied URL and confirm it resolves to a public address.
 * Returns the normalized URL string on success; throws UrlNotAllowedError
 * with a user-safe message otherwise.
 */
export async function assertUrlAllowed(rawUrl: string): Promise<string> {
  const normalized = normalizeUrl(rawUrl);
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    throw new UrlNotAllowedError("That doesn't look like a valid URL.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new UrlNotAllowedError("Only http and https URLs can be captured.");
  }
  if (parsed.username || parsed.password) {
    throw new UrlNotAllowedError("URLs with embedded credentials aren't allowed.");
  }

  const host = parsed.hostname;
  // Literal IP in the URL — check directly, no DNS.
  if (isIP(host)) {
    if (isPrivateIp(host)) {
      throw new UrlNotAllowedError("That address points to a private network.");
    }
    return normalized;
  }

  // Resolve every address and reject if any is private (DNS-rebinding defense).
  let addresses: string[];
  try {
    addresses = await resolveHost(host);
  } catch {
    throw new UrlNotAllowedError("Couldn't resolve that hostname.");
  }
  if (addresses.length === 0 || addresses.some((addr) => isPrivateIp(addr))) {
    throw new UrlNotAllowedError("That host resolves to a private network.");
  }

  return normalized;
}
