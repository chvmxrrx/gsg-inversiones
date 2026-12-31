import 'server-only';
import type { ComunaConProyectos, OpcionesFiltro, Pagina, ProyectoPublico, ProyectoResumen, Uf } from '@/contrato';
import { cache } from 'react';
import { ErrorApi, llamar } from './api';
import { entorno } from './entorno';

/** Etiqueta de caché de todo lo que depende de los proyectos. El backoffice la renueva al guardar. */
export const PROYECTOS = 'proyectos';
const cacheProyectos = { segundos: 300, etiquetas: [PROYECTOS] };

const leerComunasConApi = cache(() => llamar<ComunaConProyectos[]>('/publico/comunas', { cache: cacheProyectos }));
export const leerComunas = () => entorno.apiConfigurada ? leerComunasConApi() : Promise.resolve([]);

const leerOpcionesConApi = cache(() => llamar<OpcionesFiltro>('/publico/filtros', { cache: cacheProyectos }));
export const leerOpciones = (): Promise<OpcionesFiltro> => entorno.apiConfigurada
  ? leerOpcionesConApi()
  : Promise.resolve({ comunas: [], dormitorios: [], entregas: [], hayEntregaInmediata: false });

export const leerMapa = (): Promise<{ slug: string; actualizadoEn: string }[]> =>
  entorno.apiConfigurada
    ? llamar('/publico/mapa', { cache: cacheProyectos })
    : Promise.resolve([]);

export const leerProyectos = (filtros: URLSearchParams): Promise<Pagina<ProyectoResumen>> =>
  entorno.apiConfigurada
    ? llamar(`/publico/proyectos?${filtros}`, { cache: cacheProyectos })
    : Promise.resolve({ datos: [], total: 0, pagina: 1, paginas: 0 });

/** null si el proyecto no existe o no está publicado. */
export const leerProyecto = cache(async (slug: string): Promise<ProyectoPublico | null> => {
  if (!entorno.apiConfigurada) return null;
  try {
    return await llamar<ProyectoPublico>(`/publico/proyectos/${encodeURIComponent(slug)}`, { cache: cacheProyectos });
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) return null;
    throw error;
  }
});

/** Valor de la UF para mostrar equivalencias en pesos. Sin él, la página sigue mostrando los precios en UF. */
export const leerUf = cache(async (): Promise<Uf | null> => {
  if (!entorno.apiConfigurada) return null;
  try {
    return (await llamar<{ uf: Uf | null }>('/publico/uf', { cache: { segundos: 3600, etiquetas: ['uf'] } })).uf;
  } catch {
    return null;
  }
});
