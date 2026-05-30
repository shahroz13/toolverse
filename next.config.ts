import type { NextConfig } from "next";

// For GitHub Pages: set BASE_PATH to your repo name (e.g., "/toolverse")
// For user/org site (username.github.io): leave BASE_PATH empty or "/"
const basePath = process.env.BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  ...(basePath && { basePath }),
};

export default nextConfig;
