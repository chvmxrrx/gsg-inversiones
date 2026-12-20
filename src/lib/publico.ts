import 'server-only';
import type { ComunaConProyectos, OpcionesFiltro, Pagina, ProyectoPublico, ProyectoResumen, Uf } from '@/contrato';
import { cache } from 'react';
import { ErrorApi, llamar } from './api';

/** Etiqueta de caché de todo lo que depende de los proyectos. El backoffice la renueva al guardar. */
export const PROYECTOS = 'proyectos';
const cacheProyectos = { segundos: 300, etiquetas: [PROYECTOS] };

export const leerComunas = cache(() => llamar<ComunaConProyectos[]>('/publico/comunas', { cache: cacheProyectos }));
export const leerOpciones = cache(() => llamar<OpcionesFiltro>('/publico/filtros', { cache: cacheProyectos }));
export const leerMapa = () => llamar<{ slug: string; actualizadoEn: string }[]>('/publico/mapa', { cache: cacheProyectos });
export const leerProyectos = (filtros: URLSearchParams) =>
  llamar<Pagina<ProyectoResumen>>(`/publico/proyectos?${filtros}`, { cache: cacheProyectos });

/** null si el proyecto no existe o no está publicado. */
export const leerProyecto = cache(async (slug: string): Promise<ProyectoPublico | null> => {
  try {
    return await llamar<ProyectoPublico>(`/publico/proyectos/${encodeURIComponent(slug)}`, { cache: cacheProyectos });
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) return null;
    throw error;
  }
});

/** Valor de la UF para mostrar equivalencias en pesos. Sin él, la página sigue mostrando los precios en UF. */
export const leerUf = cache(async (): Promise<Uf | null> => {
  try {
    return (await llamar<{ uf: Uf | null }>('/publico/uf', { cache: { segundos: 3600, etiquetas: ['uf'] } })).uf;
  } catch {
    return null;
  }
});
