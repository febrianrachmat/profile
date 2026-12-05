/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three", "@react-three/fiber"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    // Case studies moved from /projects/* to /work/*; keep old links working.
    // The slug pattern excludes dots so /projects/*.png assets in /public are
    // still served directly.
    return [
      { source: "/projects/:slug([a-z0-9-]+)", destination: "/work/:slug", permanent: true },
      { source: "/projects", destination: "/work", permanent: true },
    ];
  },
};

export default nextConfig;
