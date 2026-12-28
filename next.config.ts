import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Outreach links, e.g. /go/rahul/whatsapp. The tags are read in src/lib/analytics.ts; see docs/outreach-tracking.md.
  // Temporary redirects, because browsers cache permanent ones. Extra query values such as utm_campaign carry over.
  async redirects() {
    const tags = "utm_medium=outreach&utm_content=:rep";
    return [
      { source: "/go/:rep", destination: `/?utm_source=link&${tags}`, permanent: false },
      { source: "/go/:rep/:channel", destination: `/?utm_source=:channel&${tags}`, permanent: false },
      { source: "/go/:rep/:channel/:project", destination: `/portfolio/:project?utm_source=:channel&${tags}`, permanent: false },
    ];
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
