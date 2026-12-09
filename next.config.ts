import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  serverExternalPackages: ["nodemailer"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
