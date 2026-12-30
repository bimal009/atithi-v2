import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // Public ids for Meta's signup window. Never add a secret or token here: this is sent to the browser.
  env: {
    NEXT_PUBLIC_META_APP_ID: process.env.META_APP_ID,
    NEXT_PUBLIC_GRAPH_VERSION: process.env.GRAPH_VERSION,
    NEXT_PUBLIC_WHATSAPP_CONFIGURATION_ID: process.env.WHATSAPP_CONFIGURATION_ID,
  },
  // Converts voice messages. It is a program, not JavaScript, so it is copied as it is.
  serverExternalPackages: ["ffmpeg-static"],
  outputFileTracingIncludes: {
    "/api/**": ["./node_modules/ffmpeg-static/ffmpeg"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ik.imagekit.io" },
      // The photos of the demo hotel website.
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  partialPrefetching: true,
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
