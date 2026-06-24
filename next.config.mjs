/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  images: { unoptimized: true },
  outputFileTracingExcludes: {
    "*": ["./legacy-spa/**/*"],
  },
}

export default nextConfig
