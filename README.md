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
