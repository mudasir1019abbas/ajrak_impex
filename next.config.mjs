/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for Hostinger Node.js hosting — produces a self-contained
  // .next/standalone output the server can start with `node server.js`.
  output: "standalone",

  // "use cache" and `instant` route-segment config require this flag.
  cacheComponents: true,
  // Required alongside cacheComponents (Next.js warns if omitted).
  partialPrefetching: true,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },

  // Next.js 16 uses Turbopack for production builds. @tailwindcss/turbopack
  // is required so Tailwind v4 CSS (@theme, @apply, etc.) is processed
  // correctly — postcss.config does NOT work with Turbopack's CSS pipeline.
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
