import type { NextConfig } from "next";

const backendApiUrl = process.env.BACKEND_API_URL?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  // Dev-only: lets other machines on the office LAN load the dev server (HMR, dev assets).
  allowedDevOrigins: ["192.168.0.233", "192.168.0.*"],
  async rewrites() {
    if (!backendApiUrl) return [];

    return [
      {
        source: "/backend-api/:path*",
        destination: `${backendApiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
