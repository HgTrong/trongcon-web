import type { NextConfig } from "next";

/**
 * Gym-management pages are hidden (PT-centric product), but their files are kept.
 * Remove an entry to bring a page back.
 */
const hiddenGymRoutes = [
  { source: "/membership/:path*", destination: "/premium" },
  { source: "/tim-phong-tap", destination: "/" },
  { source: "/co-so-vat-chat", destination: "/" },
  { source: "/classes", destination: "/" },
  { source: "/chuan-bi", destination: "/" },
  { source: "/hoi-dap", destination: "/" },
  { source: "/kien-thuc", destination: "/articles" },
  { source: "/cong-cu", destination: "/" },
];

const nextConfig: NextConfig = {
  async redirects() {
    return hiddenGymRoutes.map((r) => ({ ...r, permanent: false }));
  },
};

export default nextConfig;
