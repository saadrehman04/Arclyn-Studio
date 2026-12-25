import type { NextConfig } from "next";

// tours.localhost works too, so the subdomain can be tried locally at http://tours.localhost:3000
const onToursHost = [{ type: "host" as const, value: "tours\\.(?:arclynstudio\\.com|localhost)" }];

const nextConfig: NextConfig = {
  async headers() {
    // Tour films and scenes live in versioned folders (/media/<tour>/v1), so a browser can keep them for good.
    return [{ source: "/media/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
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
