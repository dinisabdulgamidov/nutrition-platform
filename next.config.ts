import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(isGithubPages
    ? {
        output: "export" as const,
        basePath: "/nutrition-platform",
        trailingSlash: true
      }
    : {
        output: "standalone" as const
      })
};

export default nextConfig;
