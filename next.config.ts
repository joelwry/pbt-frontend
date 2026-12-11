import type { NextConfig } from "next";

const backendOrigin = (process.env.PBT_API_ORIGIN || "http://localhost:5000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    // When NEXT_PUBLIC_API_BASE_URL is relative (/api/v1), proxy requests to
    // Express. This includes signed resource preview/download URLs opened in
    // the browser, so localhost:3000 does not try to serve them as Next pages.
    return [
      { source: "/api/v1/:path*", destination: `${backendOrigin}/api/v1/:path*` },
      { source: "/uploads/resource-thumbnails/:path*", destination: `${backendOrigin}/uploads/resource-thumbnails/:path*` },
    ];
  },
};

export default nextConfig;
