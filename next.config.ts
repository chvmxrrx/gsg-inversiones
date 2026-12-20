import type { NextConfig } from 'next';

const archivos = new URL(process.env.ARCHIVOS_URL || 'http://127.0.0.1:54321');
const archivosLocales = ['127.0.0.1', 'localhost'].includes(archivos.hostname);

const cabeceras = [
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  images: {
    // Solo se muestran fotos del almacenamiento público de los proyectos.
    remotePatterns: [new URL('/storage/v1/object/public/proyectos-publico/**', archivos)],
    // Next bloquea las direcciones locales; hace falta solo con el Supabase de este equipo.
    dangerouslyAllowLocalIP: archivosLocales,
  },
  // El sitio y el backoffice tienen diseños raíz distintos, así que la página 404 va aparte.
  experimental: { globalNotFound: true },
  headers: async () => [{ source: '/:path*', headers: cabeceras }],
};

export default config;
