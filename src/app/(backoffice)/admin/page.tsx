import { redirect } from 'next/navigation';
import { usuarioActual } from '@/lib/sesion';

/** Lleva al primer módulo disponible para la persona. */
export default async function Inicio() {
  const { permisos, debeCambiarClave } = await usuarioActual();
  if (debeCambiarClave) redirect('/admin/cuenta');
  if (permisos.includes('proyectos:ver')) redirect('/admin/proyectos');
  if (permisos.includes('leads:ver')) redirect('/admin/leads');
  redirect('/admin/cuenta');
}
