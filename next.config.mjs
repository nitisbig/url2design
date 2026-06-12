/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep Playwright + Chromium out of the bundler's file tracing — they are
  // resolved at runtime from node_modules / the ms-playwright browser cache.
  serverExternalPackages: ["playwright", "playwright-core", "chromium-bidi"],
};

export default nextConfig;
