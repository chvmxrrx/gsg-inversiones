import type { Metadata } from 'next';
import { FormularioIngreso } from '@/componentes/admin/formularios-cuenta';
import { Logo } from '@/componentes/admin/logo';
import type { Busqueda } from '@/lib/tipos';
import { entorno } from '@/lib/entorno';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Ingresar' };

export default async function Ingresar({ searchParams }: { searchParams: Busqueda }) {
  const { motivo } = await searchParams;
  if (!entorno.apiConfigurada) {
    return (
      <main className="ingreso">
        <div className="ingreso__caja">
          <Logo />
          <h1>Backoffice no disponible</h1>
          <p>El backoffice estará disponible cuando conectemos el backend.</p>
          <Link className="enlace enlace--oscuro" href="/">Volver al sitio</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="ingreso">
      <div className="ingreso__caja">
        <Logo />
        <h1>Ingresa al backoffice</h1>
        <FormularioIngreso aviso={motivo === 'vencida' ? 'Tu sesión venció. Ingresa de nuevo para continuar.' : undefined} />
        <p className="campo__ayuda">¿Olvidaste tu clave? Pide una clave temporal a un administrador.</p>
      </div>
    </main>
  );
}
