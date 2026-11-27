import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  output: process.platform === 'win32' ? undefined : 'standalone',
  experimental: { agentFeedback: true, serverActions: { bodySizeLimit: '32mb' } },
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } } },
};
export default nextConfig;
