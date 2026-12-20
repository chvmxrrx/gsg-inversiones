'use server';

import type { DatosProyecto, DatosProyectoNuevo, DatosSubida, DocumentoProyecto, ImagenProyecto, ProyectoCompleto, SubidaAutorizada } from '@/contrato';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { llamarConSesion } from '../api';
import { PROYECTOS } from '../publico';
import { intentar } from '../resultado';
import type { Resultado } from '../tipos';

// La API valida los datos y comprueba el permiso en cada llamada.
const rutaDe = (id: string, resto = '') => `/proyectos/${encodeURIComponent(id)}${resto}`;

/** Ejecuta un cambio y, si resulta, renueva de inmediato las páginas públicas. */
async function cambiar<T>(accion: () => Promise<T>): Promise<Resultado<T>> {
  const resultado = await intentar(accion);
  if (resultado.ok) updateTag(PROYECTOS);
  return resultado;
}

export async function crearProyecto(datos: DatosProyectoNuevo): Promise<Resultado<never>> {
  const resultado = await intentar(() => llamarConSesion<ProyectoCompleto>('/proyectos', { metodo: 'POST', cuerpo: datos }));
  if (!resultado.ok) return resultado;
  redirect(`/admin/proyectos/${resultado.datos.id}`);
}

export async function guardarProyecto(id: string, datos: DatosProyecto): Promise<Resultado<ProyectoCompleto>> {
  return cambiar(() => llamarConSesion<ProyectoCompleto>(rutaDe(id), { metodo: 'PUT', cuerpo: datos }));
}

export async function cambiarEstado(id: string, estado: 'publicado' | 'archivado'): Promise<Resultado<ProyectoCompleto>> {
  return cambiar(() => llamarConSesion<ProyectoCompleto>(rutaDe(id, '/estado'), { metodo: 'PATCH', cuerpo: { estado } }));
}

export async function eliminarProyecto(id: string): Promise<Resultado<never>> {
  const resultado = await intentar(() => llamarConSesion<never>(rutaDe(id), { metodo: 'DELETE' }));
  if (!resultado.ok) return resultado;
  redirect('/admin/proyectos');
}

export async function autorizarSubida(id: string, archivo: DatosSubida): Promise<Resultado<SubidaAutorizada>> {
  return intentar(() => llamarConSesion<SubidaAutorizada>(rutaDe(id, '/subidas'), { metodo: 'POST', cuerpo: archivo }));
}

export async function agregarImagen(id: string, ruta: string): Promise<Resultado<ImagenProyecto>> {
  return cambiar(() => llamarConSesion<ImagenProyecto>(rutaDe(id, '/imagenes'), { metodo: 'POST', cuerpo: { ruta } }));
}

export async function ordenarImagenes(id: string, orden: string[]): Promise<Resultado> {
  return cambiar(() => llamarConSesion<void>(rutaDe(id, '/imagenes/orden'), { metodo: 'PUT', cuerpo: { orden } }));
}

export async function eliminarImagen(id: string, imagenId: string): Promise<Resultado> {
  return cambiar(() => llamarConSesion<void>(rutaDe(id, `/imagenes/${encodeURIComponent(imagenId)}`), { metodo: 'DELETE' }));
}

export async function agregarDocumento(id: string, ruta: string, nombre: string): Promise<Resultado<DocumentoProyecto>> {
  return intentar(() => llamarConSesion<DocumentoProyecto>(rutaDe(id, '/documentos'), { metodo: 'POST', cuerpo: { ruta, nombre } }));
}

export async function enlaceDocumento(id: string, documentoId: string): Promise<Resultado<{ url: string }>> {
  return intentar(() => llamarConSesion<{ url: string }>(rutaDe(id, `/documentos/${encodeURIComponent(documentoId)}/enlace`)));
}

export async function eliminarDocumento(id: string, documentoId: string): Promise<Resultado> {
  return intentar(() => llamarConSesion<void>(rutaDe(id, `/documentos/${encodeURIComponent(documentoId)}`), { metodo: 'DELETE' }));
}
