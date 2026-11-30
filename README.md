# CloudDrop

Instant cloud media & file sharing built with **React + Vite + TypeScript + Tailwind CSS**, **Cloudinary**, and **Cloudflare Pages Functions**.

## Architecture

- **Frontend (`src/`)**: Drag-and-drop multi-file uploader with real `XMLHttpRequest` progress tracking, filterable asset gallery (Images, Videos, Raw files), preview modal with `f_auto,q_auto` CDN URLs & `fl_attachment` download links, and an interactive Cloudinary setup modal.
- **Backend (`functions/api/`)**: Cloudflare Pages Functions using Web Crypto (`crypto.subtle`) for HMAC/SHA-1 signing:
  - `GET /api/health` — Reports whether server-side Cloudinary credentials are configured.
  - `POST /api/sign-upload` — Generates signed Cloudinary upload parameters without exposing `CLOUDINARY_API_SECRET`.
  - `GET /api/assets` — Lists uploaded assets from Cloudinary Search API with pagination and filtering.
  - `DELETE /api/assets` — Deletes an asset from Cloudinary via signed Destroy API.

---

## 1. Cloudinary Setup (Credentials Required)

Choose one of two modes:

### Option A: Signed Mode (Recommended — Full Features)
Enables signed uploads, full cloud gallery listing, and asset deletion.

1. Log in to [Cloudinary Console](https://console.cloudinary.com/).
2. From the **Dashboard**, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. For local full-stack testing, copy `.dev.vars.example` to `.dev.vars` and fill in your credentials:
   ```bash
   cp .dev.vars.example .dev.vars
   ```

### Option B: Unsigned Mode (Quick Browser-Only Testing)
1. In Cloudinary Console, go to **Settings → Upload → Upload presets → Add upload preset**.
2. Set **Signing Mode** to **Unsigned** and save.
3. Click **Configure** in the CloudDrop UI (or set `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` in `.env`).

---

## 2. Local Development & Testing

```bash
# Install dependencies
npm install

# Run unit & component tests
npm test

# Typecheck & production build
npm run typecheck
npm run build

# Run frontend only (Unsigned mode)
npm run dev

# Run full-stack with Cloudflare Pages Functions (Signed mode with .dev.vars)
npm run build && npx wrangler pages dev dist
```

---

## 3. GitHub Setup

```bash
cd /Users/bhanu/.gemini/antigravity/scratch/clouddrop
git add .
git commit -m "Initial commit: CloudDrop application"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/clouddrop.git
git push -u origin main
```

---

## 4. Cloudflare Pages Deployment

1. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your `clouddrop` GitHub repository.
3. Configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Add **Environment Variables** (Production & Preview) under **Settings → Environment variables**:
   - `CLOUDINARY_CLOUD_NAME` (Plaintext)
   - `CLOUDINARY_API_KEY` (Encrypted)
   - `CLOUDINARY_API_SECRET` (Encrypted)
   - `CLOUDINARY_UPLOAD_FOLDER` (Plaintext, e.g. `clouddrop`)
5. Deploy!
