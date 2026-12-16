import type { NextConfig } from "next";

const backendUrl = new URL(process.env.NEXT_PUBLIC_BASE_BACKEND_URL!);
const nextConfig: NextConfig = {
  /* config options here */
  typedRoutes: true,
  transpilePackages: ["@cloudvault/ui"],
  images: {
    remotePatterns: [
      {
        hostname:
          "cloud-vault.6bbd5fbd35dc2699d3e65ea22cb48ead.r2.cloudflarestorage.com",
      },
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "drive.google.com",
      },
      {
        protocol: backendUrl.protocol.replace(":", "") as "http" | "https",
        hostname: backendUrl.hostname,
        port: backendUrl.port,
        pathname: "/**",
      },
    ],
  },
  allowedDevOrigins: ["127.0.0.1", "*.wasifali.net"],
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
