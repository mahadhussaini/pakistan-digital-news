import { parseImageHosts } from "./src/lib/image-hosts.mjs";

const imageHosts = parseImageHosts(process.env.IMAGE_HOSTS);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Read at build time, so the app knows which images it may optimize.
  env: { IMAGE_HOSTS: imageHosts.join(",") },
  images: {
    // Only these hosts are optimized. Other images are loaded directly from their site
    // (see src/components/RemoteImage.tsx), so /_next/image cannot be used as an open proxy.
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https", hostname })),
  },
};

export default nextConfig;
