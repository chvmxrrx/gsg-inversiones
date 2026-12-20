'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Navegacion({ enlaces }: { enlaces: { texto: string; destino: string }[] }) {
  const ruta = usePathname();
  return (
    <nav className="navegacion" aria-label="Backoffice">
      {enlaces.map(({ texto, destino }) => (
        <Link key={destino} href={destino} aria-current={ruta.startsWith(destino) ? 'page' : undefined}>{texto}</Link>
      ))}
    </nav>
  );
}
