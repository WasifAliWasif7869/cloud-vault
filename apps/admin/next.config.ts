import type { NextConfig } from "next";

const backendUrl = new URL(process.env.NEXT_PUBLIC_BASE_BACKEND_URL!);

const nextConfig: NextConfig = {
  basePath: "/admin",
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
        protocol: backendUrl.protocol.replace(":", "") as "http" | "https",
        hostname: backendUrl.hostname,
        port: backendUrl.port,
        pathname: "/**",
      },
    ],
  },
  allowedDevOrigins: ["127.0.0.1", "*.wasifali.net"],
};

export default nextConfig;
