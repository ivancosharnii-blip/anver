import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@supabase/supabase-js"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "zlnwlaubmcmhbwqkchzq.supabase.co",
        pathname: "/storage/v1/object/public/anver-images/**",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/sateen-stripe", destination: "/sateen", permanent: true },
    ];
  },
};

export default nextConfig;
