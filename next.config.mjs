/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Admins can paste an image link from any HTTPS site.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
