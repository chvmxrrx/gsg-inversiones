import type { Permiso } from '@/contrato';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/componentes/admin/logo';
import { Navegacion } from '@/componentes/admin/navegacion';
import { salir } from '@/lib/acciones/sesion';
import { usuarioActual } from '@/lib/sesion';

/** Cada módulo nuevo del CRM se agrega aquí con el permiso que exige. */
const MODULOS: { texto: string; destino: string; permiso: Permiso }[] = [
  { texto: 'Proyectos', destino: '/admin/proyectos', permiso: 'proyectos:ver' },
  { texto: 'Leads', destino: '/admin/leads', permiso: 'leads:ver' },
  { texto: 'Usuarios', destino: '/admin/usuarios', permiso: 'usuarios:gestionar' },
];

export default async function DisenoPanel({ children }: { children: ReactNode }) {
  const { nombre, rol, permisos, debeCambiarClave } = await usuarioActual();
  const enlaces = debeCambiarClave ? [] : MODULOS.filter(({ permiso }) => permisos.includes(permiso));
  return (
    <div className="panel">
      <header className="lateral">
        <Logo />
        <Navegacion enlaces={enlaces.map(({ texto, destino }) => ({ texto, destino }))} />
        <div className="sesion">
          <div><strong>{nombre}</strong>{rol.nombre}</div>
          <Link className="btn-texto" href="/admin/cuenta">Mi cuenta</Link>
          <form action={salir}><button className="btn-texto" type="submit">Salir</button></form>
        </div>
      </header>
      <main className="contenido">{children}</main>
    </div>
  );
}
