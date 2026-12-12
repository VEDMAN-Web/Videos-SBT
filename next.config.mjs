/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.b-cdn.net" },
      { protocol: "https", hostname: "vz-*.b-cdn.net" },
    ],
  },
  experimental: { serverActions: { bodySizeLimit: "8mb" } },
};
export default nextConfig;
