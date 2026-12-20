import type { Rol, Usuario } from '@/contrato';
import type { Metadata } from 'next';
import { GestionUsuarios } from '@/componentes/admin/gestion-usuarios';
import { llamarConSesion } from '@/lib/api';
import { exigirPermiso } from '@/lib/sesion';

export const metadata: Metadata = { title: 'Usuarios' };

export default async function PaginaUsuarios() {
  const { id } = await exigirPermiso('usuarios:gestionar');
  const [usuarios, roles] = await Promise.all([llamarConSesion<Usuario[]>('/usuarios'), llamarConSesion<Rol[]>('/usuarios/roles')]);
  return <GestionUsuarios usuarios={usuarios} roles={roles} idPropio={id} />;
}
