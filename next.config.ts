import type { NextConfig } from "next";

// tours.localhost works too, so the subdomain can be tried locally at http://tours.localhost:3000
const onToursHost = [{ type: "host" as const, value: "tours\\.(?:arclynstudio\\.com|localhost)" }];

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      // The root of tours.arclynstudio.com is the /tours page.
      beforeFiles: [{ source: "/", has: onToursHost, destination: "/tours" }],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: "/tours", has: onToursHost, destination: "/", permanent: true },
      // Every other page lives on the main domain. Assets, API routes and files with an extension stay put.
      {
        source: "/:path((?!_next/|api/|.*\\.).+)",
        has: onToursHost,
        destination: "https://www.arclynstudio.com/:path",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
