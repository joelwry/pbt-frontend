# PBT Frontend – Render environment

Set these values on the Next.js Render service before building/deploying:

```env
NEXT_PUBLIC_API_BASE_URL=https://YOUR-BACKEND.onrender.com/api/v1
NEXT_PUBLIC_API_ORIGIN=https://YOUR-BACKEND.onrender.com
PBT_API_ORIGIN=https://YOUR-BACKEND.onrender.com
```

`PBT_API_ORIGIN` is read by `next.config.ts` at build time. It is used for the `/api/v1/*` and `/uploads/resource-thumbnails/*` rewrites. Set it to the backend service origin (no `/api/v1` suffix and no trailing slash), then trigger a new frontend build.

The fixed PBT launch resource artwork lives in `public/resources/` and is served directly by Next.js. It does not use `PBT_API_ORIGIN`. Bunny CDN thumbnail URLs are absolute URLs stored in the resource `thumbnailUrl` field and are loaded directly by the browser.
