import type { NextConfig } from "next";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "**.r2.dev",
  },
];

const mediaBaseUrl = process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
if (mediaBaseUrl) {
  try {
    const parsed = new URL(mediaBaseUrl);
    remotePatterns.push({
      protocol: parsed.protocol.replace(":", "") as "http" | "https",
      hostname: parsed.hostname,
    });
  } catch {
    // Ignore invalid URL during local config evaluation
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  poweredByHeader: false,
  // Always render OpenGraph metadata synchronously in <head> for Messenger (Facebot), Telegram, WhatsApp, etc.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns,
  },
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
