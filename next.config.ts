import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NEXT_DIST_DIR lets a second dev server run side by side (used for testing).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  agentRules: false, // stop Next.js generating an AGENTS.md file
  serverExternalPackages: ["@electric-sql/pglite", "drizzle-kit"],
};

export default nextConfig;
