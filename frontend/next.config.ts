import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Xuất bản standalone để Docker image chỉ chứa server + static cần thiết
  output: "standalone",

  // Ẩn header X-Powered-By để giảm thông tin lộ ra ngoài
  poweredByHeader: false,

  reactStrictMode: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
