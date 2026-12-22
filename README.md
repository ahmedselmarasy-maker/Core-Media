# Core Media

Live Core Media website and admin dashboard, deployed from GitHub to Vercel.

- `index.html` is the public site. `admin.html` is the protected content editor.
- `data/cms.json` is the **only** CMS data file.
- Videos are linked from YouTube playlists or individual YouTube videos, not uploaded to the repository.
- The «كور ميديا» section also shows every public channel upload whose title starts with `كور ميديا |`, a few minutes after it is published (`loadCoreReels` in `api/playlist.mjs`).
- Designs must be externally hosted direct HTTPS image URLs (WebP, JPG or PNG), for example Cloudinary or ImageKit. Image files are not uploaded into GitHub. The old file uploader is intentionally disabled.
- Pages: `/` (sections, selected works, services), `/works/<section>`, `/about`, `/contact`. `api/page.mjs` serves `index.html` with each page's own title and sharing data; `api/sitemap.mjs` serves `/sitemap.xml` and `/robots.txt`.
- Sections with no visible work are hidden automatically. `theme.css` holds the brand look and loads last.
- When the domain changes, update the `core-media-eg.vercel.app` links in the `seo` block of `index.html`.
- The live version does **not** depend on Supabase or on old client-project records.

## Deployment environment

Admin access requires `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `GITHUB_TOKEN`, `GITHUB_REPOSITORY`, and `GITHUB_BRANCH`. `YOUTUBE_API_KEY` is optional; playlist discovery falls back to the YouTube IFrame API.

Old client media and migration/setup files were deleted from the current branch. Prior Git commits and storage at external providers are separate.

## Search pages

- `/services/<slug>` and `/en/services/<slug>`: texts in `lib/services.mjs`, layout in `lib/site-pages.mjs`, styles in `pages.css`.
- `/en`: the English home page, in `lib/site-pages.mjs`.
- `/works/<section>`: the sentence under each section is its description in the admin panel; search titles are in `lib/seo.mjs`.
- `google1113e0546a53efa0.html` proves site ownership to Google Search Console. Do not delete it.
- Phone, email, address, hours and social profiles for search engines: `lib/company.mjs`. The visible address and the JSON-LD block in `index.html` are static copies: update both when these facts change.
- Moving to a new domain: every page follows the domain it is opened on except the home page. Replace `core-media-eg.vercel.app` in `index.html`, then redirect the old domain to the new one in Vercel.
