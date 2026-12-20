import type { ProyectoCompleto } from '@/contrato';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { EditorProyecto } from '@/componentes/admin/editor-proyecto';
import { ErrorApi, llamarConSesion } from '@/lib/api';
import { exigirPermiso } from '@/lib/sesion';

type Props = { params: Promise<{ id: string }> };

const leer = cache(async (id: string): Promise<ProyectoCompleto | null> => {
  try {
    return await llamarConSesion<ProyectoCompleto>(`/proyectos/${encodeURIComponent(id)}`);
  } catch (error) {
    // 400: la dirección no trae un identificador válido.
    if (error instanceof ErrorApi && [400, 404].includes(error.estado)) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await leer((await params).id))?.nombre ?? 'Proyecto' };
}

export default async function PaginaEditor({ params }: Props) {
  const { permisos } = await exigirPermiso('proyectos:ver');
  const proyecto = await leer((await params).id);
  if (!proyecto) notFound();
  const inmobiliarias = await llamarConSesion<string[]>('/proyectos/inmobiliarias');
  return <EditorProyecto inicial={proyecto} inmobiliarias={inmobiliarias} permisos={permisos} />;
}
