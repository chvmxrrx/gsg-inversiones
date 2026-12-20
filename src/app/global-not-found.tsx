import '@/estilos/tokens.css';
import '@/estilos/sitio.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { fuentes } from '@/lib/fuentes';

export const metadata: Metadata = { title: 'Página no encontrada | GSG Inversiones' };

export default function PaginaNoEncontrada() {
  return (
    <html lang="es-CL" className={fuentes}>
      <body>
        <main className="portadilla portadilla--completa">
          <div className="container">
            <h1>Esta página no existe</h1>
            <p className="entradilla">Revisa la dirección o vuelve al inicio.</p>
            <Link className="boton boton--primario" href="/">Ir al inicio</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
