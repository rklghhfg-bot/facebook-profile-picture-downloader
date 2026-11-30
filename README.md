# FB Pixel Downloader

> **Download Facebook Profile Pictures & Cover Photos in HD.**
> A modern, responsive web application for retrieving publicly accessible Facebook Page profile pictures and cover photos in HD quality.

---

## Features

- **Profile Picture Downloader**: Retrieve high-resolution 1:1 circular profile avatars with source resolution preservation (up to 1080x1080).
- **Cover Photo Downloader**: Retrieve wide panoramic Facebook cover banners (up to 1600x600 or 1200x450).
- **Quality Tiers**: Select between Original Quality, HD Quality (720p/1200p), Medium, and Standard resolutions.
- **ZIP Packaging**: Download both the Profile Picture and Cover Photo together in a single clean `.zip` archive with manifest metadata.
- **Multiple Facebook URL Formats**:
  - `https://www.facebook.com/pagename`
  - `https://facebook.com/pagename`
  - `https://www.facebook.com/profile.php?id=123456789`
  - `https://m.facebook.com/pagename`
  - `https://www.facebook.com/pages/pagename/123456789`
- **Clipboard One-Tap Paste**: Quickly paste Facebook links from clipboard.
- **SSRF & Security Protected**: Validates destination domains against Facebook hostnames, blocking local network addresses.
- **No Registration Required**: Completely free, private, and mobile-friendly with responsive touch targets.

---

## Architecture & Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express, TSX, JSZip
- **Retrieval Engine**:
  - Resilient OpenGraph & Public Web Extraction Engine
  - Optional Meta Graph API integration via `META_ACCESS_TOKEN`

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

If you have a Meta Developer App Access Token, you can add it to `.env`:
```env
META_ACCESS_TOKEN="your_meta_access_token_here"
```
*Note: If no token is provided, the application automatically uses the resilient public OpenGraph & page asset extraction engine.*

### 3. Start Development Server
```bash
npm run dev
```
The server will start at `http://localhost:3000`.

### 4. Build for Production
```bash
npm run build
npm start
```

---

## Disclaimer

FB Pixel Downloader is an independent utility and is not affiliated with, endorsed by, or associated with Meta Platforms, Inc. Facebook is a trademark of Meta Platforms, Inc. Image rights remain with their respective copyright holders.

---

## Deployment options

The frontend (`src/`, built with Vite into `dist/`) is the same for every host. Only the backend differs — pick one. No design, UI or feature changes are needed between options.

| Hosting | Backend | Key files |
| --- | --- | --- |
| InfinityFree (free, PHP 8.4) | `api/*.php` (pure PHP + cURL) | Upload the built `dist/` contents plus `api/` and `.htaccess` into `htdocs/` |
| Cloudflare Pages (free) | `functions/api/*` + `lib/facebook.ts` (Pages Functions, Web APIs) | Framework preset Vite, build command `npm install --legacy-peer-deps && npm run build`, output directory `dist`, no environment variables |
| Local / any Node host | `server.ts` (Express, run with `tsx`) | `npm install --legacy-peer-deps && npm run build`, then `./node_modules/.bin/tsx server.ts` |

All three backends expose the same endpoints with the same responses: `GET /api/config`, `POST /api/fetch-page`, `GET /api/download`. No Meta access token is required; without one the public retrieval engine is used.

### InfinityFree (PHP) notes

- `public/.htaccess` is copied into `dist/` by the build and rewrites `/api/config`, `/api/fetch-page` and `/api/download` to the PHP files, with an SPA fallback to `index.html`. InfinityFree limits: PHP/HTML/JS files under 1 MB, `.htaccess` under 10 kB.
- Outbound HTTPS (port 443) via cURL is allowed on InfinityFree free hosting, which is what the PHP backend uses to reach Facebook/Graph and the image CDN.

### Cloudflare Pages notes

- `public/_redirects` provides the SPA fallback (`/* /index.html 200`); Pages Functions routing takes precedence for `/api/*`. Do not deploy the Node `server.ts` or the PHP `api/` files to Cloudflare — they are inert there.

### Known behaviour (all backends)

- Public Facebook Pages (for example `facebook.com/facebook`, `facebook.com/NASA`) return the profile picture with qualities. Personal profiles return a `422` restriction because Facebook returns a generic silhouette avatar for unauthenticated requests. Facebook share links (`facebook.com/share/...`) may need the canonical Page/profile URL instead.
