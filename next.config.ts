import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the e2b preview proxy host to load dev resources.
  // This is required so the live preview iframe can fetch JS chunks
  // when accessing the dev server from a different origin.
  allowedDevOrigins: [
    "3000-i5trsmsj4lj77539tvfse.e2b.app",
    "*.e2b.app",
    "localhost",
    "127.0.0.1",
  ],
};

export default nextConfig;
