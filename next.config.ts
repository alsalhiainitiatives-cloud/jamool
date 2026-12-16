import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // The kids' app serves the platform's section pages under /app/p/* so the
  // app never leaves its own address space (and its own look).
  async rewrites() {
    return [{ source: "/app/p/:path*", destination: "/:path*" }];
  },
  async redirects() {
    return [
      { source: "/surahs", destination: "/noor", permanent: false },
      { source: "/surahs/:slug", destination: "/noor/tardeed/:slug", permanent: false },
    ];
  },
};

export default nextConfig;
