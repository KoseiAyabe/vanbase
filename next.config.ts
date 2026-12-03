import type { NextConfig } from "next";

// Only this project's public storage is allowed through the image optimizer
const supabaseHostname = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  // Agent instructions are maintained in AGENTS.md; stop `next dev` from adding its own block
  agentRules: false,
  // The rent list is the home page; /rent/<slug> detail pages stay as they are
  async redirects() {
    return [{ source: "/rent", destination: "/", permanent: true }];
  },
  images: {
    remotePatterns: [
      // Placeholder image for posts without photos (PLACEHOLDER_IMAGE in lib/postImages.ts)
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      ...(supabaseHostname
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHostname,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
