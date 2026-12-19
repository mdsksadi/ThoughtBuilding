import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  experimental: {
    typedRoutes: true,
  },
  images: {
    // Local uploads during development; remote patterns can be added later for production storage/CDN.
    remotePatterns: [],
  },
};

export default withNextIntl(nextConfig);
