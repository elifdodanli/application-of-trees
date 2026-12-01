import type { NextConfig } from "next";

// Static export: `npm run build` writes the whole site to `out/`,
// which Netlify (or any static host) can serve as-is.
const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
