import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configurar proxy para evitar problemas de CORS en desarrollo
  async rewrites() {
    return [
      {
        // Todas las peticiones a /api/* se redirigen al backend
        source: '/api/:path*',
        destination: 'http://localhost:8000/api/:path*',
      },
    ];
  },
  // Configurar Turbopack para evitar advertencias sobre múltiples lockfiles
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
