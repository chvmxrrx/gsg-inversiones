import type { MetadataRoute } from 'next';
import { entorno } from '@/lib/entorno';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/ingresar'] }, sitemap: `${entorno.sitioUrl}/sitemap.xml` };
}
