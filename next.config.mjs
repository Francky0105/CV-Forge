/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Ces packages ne doivent pas être bundlés côté serveur (top-level await,
  // workers, dépendances natives) — sinon les routes API renvoient une 500.
  experimental: { serverComponentsExternalPackages: ["puppeteer", "pdf-parse", "pdfjs-dist", "mammoth"] },
};
export default nextConfig;
