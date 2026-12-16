import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      { source: "/surahs", destination: "/noor", permanent: false },
      { source: "/surahs/:slug", destination: "/noor/tardeed/:slug", permanent: false },
    ];
  },
};

export default nextConfig;
