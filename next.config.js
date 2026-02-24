// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Frontend_Architecture §1, Gravity_Claw_Backend_Architecture §13
// Purpose: Next.js configuration for the Gravity Claw monolith
// Date: 2026-02-24

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    serverComponentsExternalPackages: ['better-sqlite3', 'pino', 'pino-pretty'],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // better-sqlite3 is a native module — exclude from client bundle
      config.externals = [...(config.externals || []), 'better-sqlite3'];
    }
    return config;
  },
};

module.exports = nextConfig;
