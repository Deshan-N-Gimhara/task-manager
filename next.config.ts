import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Pin root so Turbopack doesn't mis-resolve next/ (esp. with spaces in path)
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
