/** @type {import('next').NextConfig} */
export default {
  devIndicators: false, poweredByHeader: false, outputFileTracingRoot: process.cwd(),
  serverExternalPackages: ['pino'],
  experimental: { cpus: 2 },
};
