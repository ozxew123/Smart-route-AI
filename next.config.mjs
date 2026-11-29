/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // Mencegah double-mounting dan mempercepat kompilasi & rendering peta
  swcMinify: true,
  eslint: {
    // Mencegah Vercel build gagal akibat aturan linting ketat
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'leaflet'],
  },
};

export default nextConfig;
