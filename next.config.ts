import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve uploaded files from the uploads directory
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: "/api/serve/:path*",
      },
    ];
  },
};

export default nextConfig;
