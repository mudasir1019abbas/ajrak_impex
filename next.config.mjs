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

  // turbopack config is dev-only; it has no effect during `next build`
  // and is omitted here to keep the production config clean.
};

export default nextConfig;
