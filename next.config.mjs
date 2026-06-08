/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Puppeteer ne doit pas être bundlé côté serveur
  experimental: { serverComponentsExternalPackages: ["puppeteer"] },
};
export default nextConfig;
