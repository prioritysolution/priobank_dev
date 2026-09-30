import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-only: lets other machines on the office LAN load the dev server (HMR, dev assets).
  allowedDevOrigins: ["192.168.0.233", "192.168.0.*"],
};

export default nextConfig;
