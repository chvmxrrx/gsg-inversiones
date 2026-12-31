import type { MetadataRoute } from 'next';
import { entorno } from '@/lib/entorno';
import { leerMapa } from '@/lib/publico';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const proyectos = entorno.apiConfigurada ? await leerMapa() : [];
  return [
    { url: entorno.sitioUrl },
    { url: `${entorno.sitioUrl}/proyectos` },
    ...proyectos.map(({ slug, actualizadoEn }) => ({ url: `${entorno.sitioUrl}/proyectos/${slug}`, lastModified: actualizadoEn })),
  ];
}
