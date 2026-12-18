import type { NextConfig } from "next";

// allowedDevOrigins only affects local development in the hosted preview.
// It has no effect on production builds or on Vercel deployments.
const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "pv-2f74f3166a67-a37l-e769c38c-26ac-4a26-af90-9cac66755ad1.freebuff.site",
    "e6ipg6ncxe-3000.agent37.app",
    "06yufgce4t-3000.agent37.app",
    "pv-2f74f3166a67-a37l-e47c9d2a-a86c-4a75-91ce-aa74f3df7866.freebuff.site",
  ],
  // Keep the repository free of auto-generated agent instruction files.
  agentRules: false,
  // Keep development screenshots clean.
  devIndicators: false,
  async redirects() {
    return [
      { source: "/checker", destination: "/check", permanent: false },
      { source: "/app", destination: "/check", permanent: false },
      { source: "/scan", destination: "/check", permanent: false },
    ];
  },
};

export default nextConfig;
