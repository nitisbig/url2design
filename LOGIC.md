 what kind of backend and business logic is sutaible for this project

    2. A worker picks up the job, runs the capture, writes assets to storage, updates status
    3. Client polls GET /api/convert/[jobId] (or Supabase Realtime subscription) until done

    The capture engine (the real business logic)

    - Headless browser: Playwright or Puppeteer (Chromium). This is the heart of it — navigate, wait for network idle, then:
      - PNG/JPEG: page.screenshot({ fullPage: true, type }) — your Settings already expose scale (deviceScaleFactor) and full-page toggle, so wire those straight in.
      - HTML: page.content() + inline/rewrite asset URLs so it's self-contained.
      - Tokens/palette: extract computed styles, dominant colors, fonts, spacing → feeds design.md.
    - Where it runs: headless Chromium doesn't fit in standard serverless (size/timeout). Realistic options:
      - A small dedicated container/VM worker (Fly.io, Railway, a Render worker), or
      - A browser-as-a-service API (Browserless, ScrapingBee, Cloudflare Browser Rendering) to avoid running Chromium yourself.

    Supabase (already enabled in your config)

    - Postgres: conversions/exports/jobs tables — mirrors your ConversionResult and ExportRecord types, so the Export page and history become real with almost no frontend change.
    - Storage: the generated PNG/JPEG/HTML/design.md files; serve via signed URLs.
    - Auth: the "Sign In" button → Supabase Auth; scope conversions per user with RLS.
    - Realtime: push job-status updates instead of polling.

    design.md generation

    Two tiers: a deterministic template (what your mock does now — fill from extracted DOM/style data) for speed and zero cost, optionally upgraded with an LLM pass (Claude) that turns raw extracted tokens into
    a polished, structured brief.

    Figma export

    The "Send to Figma" action needs the Figma REST API + a Personal Access Token (the Settings token field is already there). Note: the REST API can't freely create arbitrary editable layouts — realistically
    you either generate a .fig-importable structure, push image fills, or pair it with a Figma plugin. This is the most complex export path; treat it as its own milestone.

    Cross-cutting concerns worth building in early

    - Rate limiting + abuse protection — you're fetching arbitrary user-supplied URLs.
    - SSRF guarding — block internal/private IP ranges (localhost, 169.254.*, RFC1918) so the capturer can't be pointed at your own infra.
    - Caching — same URL within N minutes → return the prior capture; rendering is expensive.
    - Timeouts/retries — pages hang; cap render time and surface a clean error status (your workspace already has an error state).

    Bottom line: async job queue + headless-browser capture worker + Supabase (DB/Storage/Auth/Realtime), with Next API routes as the thin orchestration layer. Because your mock already isolates everything in
    lib/mock/conversion.ts with typed return shapes, the swap is mostly replacing that one module and adding the worker — the UI stays as-is.