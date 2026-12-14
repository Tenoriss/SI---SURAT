/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Cache RSC di client: navigasi ulang / back-forward dalam 30 dtk instan.
  // Mutasi tetap memakai router.refresh() yang menghapus cache ini.
  experimental: {
    staleTimes: { dynamic: 30, static: 300 },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "*.supabase.in" },
    ],
  },
};

export default nextConfig;
