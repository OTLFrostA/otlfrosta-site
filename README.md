# Product homepage — otlfrosta.com

A static, privacy-preserving landing page managed in this standalone repository (`main` branch). The browser extension lives in `OTLFrostA/gemini-exporter`.

## Product experience and content architecture

- **Home**: local export workflows, real Workbench and popup previews, sample documents and a detailed FAQ.
- **Features**: complete published capabilities grouped by user workflow.
- **Examples**: real PDF, Word, Markdown, HTML and JSON from one synthetic conversation, with downloadable attachment bundle.
- **Guides**: index of the existing search-intent pages.
- **Blog**: copy `templates/blog-post.en.html` to `public/blog/<slug>.html` and `templates/blog-post.zh.html` to `public/zh/blog/<slug>.html`, add cards to `public/blog.html` & `public/zh/blog.html` (with matching `data-category` values: `internals`, `privacy`, `workflows`, or `releases`), and add both canonical URLs to `public/sitemap.xml`.
- **Changelog**: GitHub release history, clearly distinguishing the Chrome Web Store version.
- **Privacy**: unchanged extension and website policies.

Demo assets are generated in the unprivileged validation job from the pinned published extension commit `67c7dc5eb5e4d1cac2a8cf0171bf684b1474b152` (v2.1.1). The actual L4 renderers and Typst WASM produce five file formats from synthetic inputs; the extension's existing anonymous README screenshot test captures the actual UI in sandboxed Chromium with outbound requests blocked. The validated assets are cached and passed to the deployment job as an artifact. No real user chats or account credentials are used; the validation job does not have deployment secrets. The release source exposes five formats including Word; the screenshot fixture's stale four-format assertion is updated only in the temporary checkout, not the product UI. Do not replace actual sample outputs with manually composed look-alikes. To regenerate for a future release, update the pinned source, script, assertions, cache key, release notes, and advertised feature set together.

## Site languages

Each English page has a static Simplified Chinese counterpart under `public/zh/`, including guides, articles, and the policy pages. When publishing or changing content, update both editions, their canonical and alternate links, and the sitemap. The shared header switch preserves the current page, query parameters and section. On entry through an original URL, the first supported browser language selects the edition unless a manual preference was saved. Direct Chinese links open in Chinese.

## Search-intent guides

| Clean URL | Static source | Search intent |
| --- | --- | --- |
| `/export-all-gemini-chats` | `public/export-all-gemini-chats.html` | Bulk export all chats, skip completed exports |
| `/import-google-takeout-gemini` | `public/import-google-takeout-gemini.html` | Import official Google Takeout ZIP, convert archives |
| `/automatic-gemini-chat-backup` | `public/automatic-gemini-chat-backup.html` | Background downloads and manually refreshing a local archive |
| `/export-gemini-chat-formats` | `public/export-gemini-chat-formats.html` | Compare and export PDF, Word, Markdown, HTML, JSON |

These are useful how-to pages, **not claims of support for unshipped features**. Published Chrome Web Store support is Gemini; other platform integrations are experimental. Describe background downloads as user-initiated. Automatic backup is unavailable in the advertised release. Attachment availability is conditional; scanning alone does not create a backup. Do not copy Extry's product claims (e.g. independent archive index, Excel export, server typeset PDF) into Gemini Exporter without implementation and verification.

The light visual system is shared through `public/styles.css`, `public/product.css` and `public/guides.css`, with no external libraries or fonts. Each page must keep a unique title, meta description, self canonical URL, OG metadata, semantic headings, relevant Workbench terminology, internal links, privacy claims and honest limitations. When adding a page, link it from the homepage/other guides and add it to `public/sitemap.xml`. Keep `public/_headers`, privacy pages and `public/utm.js` behavior intact. Each guide's Chrome Web Store CTA carries a page-specific default `utm_campaign` while preserving validated inbound campaign parameters.

## Deploy via Cloudflare Pages

- Project: `otlfrosta-web`
- Repo: `OTLFrostA/otlfrosta-site`
- Production branch: `main`
- Framework: None; deployable output directory: `public` (Cloudflare build validation retained for Git previews; production upload is done by GitHub Actions)
- PR preview branches: Cloudflare Git integration may create previews; GitHub Actions owns all production deployments, with Cloudflare native production auto-deploy disabled
- Site URL: `https://otlfrosta-web.pages.dev`
- Live custom domains: `otlfrosta.com` and `www.otlfrosta.com` both belong to `otlfrosta-web`; Cloudflare DNS has proxied CNAMEs to `otlfrosta-web.pages.dev`, with an existing zone-level 301 from `www` to the apex.

The Cloudflare zone has **Web Analytics auto-injection enabled** (EU Lite mode excludes EU visitor metrics). Cloudflare Web Analytics does not use analytics cookies or fingerprinting. `public/_headers` allows Cloudflare's plain and versioned beacon paths, same-origin `/cdn-cgi/rum` reporting, and Google's documented non-advertising analytics endpoints. Optional GA4 (property 560792661, web stream 16208518519, tag G-JNJBLJPDGQ) loads only after explicit consent, with advertising features disabled. No external fonts or extension telemetry. A tiny local first-party script (`public/utm.js`) copies inbound UTM values to Chrome Web Store CTA URLs without network calls.

## X Bio short URL and attribution

- `https://otlfrosta.com/x` responds with HTTP 302 to `https://otlfrosta.com/?utm_source=twitter&utm_medium=social&utm_campaign=x_bio` via `public/_redirects`.
- The homepage CTA buttons read `utm_source`, `utm_medium`, and `utm_campaign` directly from the current URL and pass them through to the Chrome Web Store link. Values must be short ASCII campaign tokens. No cookies, visitor IDs or extra requests from **the UTM pass-through script itself**. It stores a boolean only when a developer explicitly enables internal test mode; Cloudflare's independently configured Web Analytics beacon is separate.
- When there are no incoming UTM parameters, existing default `utm_source=otlfrosta.com&utm_medium=website&utm_campaign=hero|footer` remains unchanged.
- For new source-specific entry points, define a new path rule in `public/_redirects`, no DNS record required. Website changes belong here, not in the extension repository.

This tracks campaign-level Chrome Web Store visits and installs, not X post impressions or cross-site user identities.

### Internal testing

Open `https://otlfrosta.com/?analytics_test=1` once on each developer browser to persist an explicit local test flag. All matching Chrome Web Store links then use `internal_test / test / website_test` instead of marketing attribution. Preview hostnames are always marked as tests. Open `https://otlfrosta.com/?analytics_test=0` to clear the flag. The flag is not a visitor identifier; normal visitors do not create it. This separates test store referrals and suppresses the website GA4 tag, but does not suppress Cloudflare's automatic page-performance beacon. RUM is an approximate browser-visit baseline, not proof of a unique human.

## Website GA4

The first-party `public/analytics.js` implements basic opt-in consent, a footer preference control, and no tag on preview hosts, developer test mode, detected WebDriver, or GPC. It records standard page views plus `store_click` (not installs) and `engaged_visit` (trusted interaction and ten seconds of foreground time). The opt-in audience is a subset of website visitors; these metrics do not prove a visit is human. GA4 property data is separate from Chrome Web Store property 551943445. Review the stream's enhanced measurement and advertising settings in Analytics Admin. Do not add website tracking to the extension.

## Separate privacy policies

- **Chrome Web Store Privacy Policy URL:** `https://otlfrosta.com/privacy` (`public/privacy.html`) describes the browser extension's local-only processing, local storage, permissions and source-service requests. It is linked from the homepage's extension privacy FAQ.
- **Website privacy:** `https://otlfrosta.com/website-privacy` (`public/website-privacy.html`) describes Cloudflare-hosted website analytics, infrastructure processing, and campaign URL pass-through. It is linked from the homepage footer.
- Both pages have English and Simplified Chinese sections and a two-link policy switcher (plain links; no JavaScript tabs).
- Keep extension claims aligned with [`OTLFrostA/gemini-exporter/docs/PRIVACY_POLICY.md`](https://github.com/OTLFrostA/gemini-exporter/blob/main/docs/PRIVACY_POLICY.md) when the extension changes, and website analytics claims aligned with Cloudflare's live RUM/EU Lite configuration. The two static pages are independent snapshots rather than a new build-time dependency.
- `public/privacy.css` styles both policy pages; it does not affect the homepage.

## CI/CD (merge to deploy)

- Source of truth: `OTLFrostA/otlfrosta-site` `main`.
- `.github/workflows/site-ci.yml` runs `Validate static site` for every PR and push to `main`. It validates syntax, internal links/assets, anchors, canonical URLs, sitemap, privacy policies, redirects and security headers.
- On pushes to `main` **after validation succeeds**, the same GitHub Actions workflow runs `Deploy to Cloudflare Pages` using `cloudflare/wrangler-action@v4` and `pages deploy public --project-name=otlfrosta-web --branch=main`.
- The deploy job uses GitHub Actions **environment `production`**. Store `CLOUDFLARE_API_TOKEN` (Cloudflare Pages Edit permission for the website account) and `CLOUDFLARE_ACCOUNT_ID` as that environment's secrets. Only the deploy job receives these values; PR validation does not. Do not commit API tokens or expose them in logs.
- Cloudflare's **native production Git auto-deployment is disabled** to avoid duplicate deployments. The Pages project remains Git-connected, and optional PR previews do not publish production releases.
- Workflow deployment runs are serialized for the production project. No tag or manual upload is required for normal website updates; merges deploy automatically after CI.
- GitHub branch protection requiring `Validate static site` is recommended, if supported by repository rules.
- The domain migration was completed on November 4, 2026. The legacy Cloudflare Pages project `otlfrosta-site` was deleted, and the retired `website` branch was removed from `OTLFrostA/gemini-exporter`. Do not restore the old Pages deployment pipeline.

## Release verification

After a website change is pushed to `main`, confirm that Cloudflare Pages `otlfrosta-web` created a successful production deployment. Check `/`, `/privacy`, `/website-privacy`, `/robots.txt`, `/sitemap.xml`, campaign redirects such as `/x`, image and CSS assets, and the Cloudflare Web Analytics configuration. Keep the public URL and canonical metadata stable during hosting migrations.
