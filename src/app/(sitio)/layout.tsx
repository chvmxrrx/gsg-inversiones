import '@/estilos/tokens.css';
import '@/estilos/sitio.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Cabecera } from '@/componentes/sitio/cabecera';
import { RecordarOrigen } from '@/componentes/sitio/origen';
import { Pie } from '@/componentes/sitio/pie';
import { entorno } from '@/lib/entorno';
import { fuentes } from '@/lib/fuentes';

const TITULO = 'GSG Inversiones | Asesoría e inversión inmobiliaria en Santiago';

export const metadata: Metadata = {
  metadataBase: new URL(entorno.sitioUrl),
  title: { default: TITULO, template: '%s | GSG Inversiones' },
  description: 'Asesoría en compra, venta e inversión en departamentos en Santiago de Chile. Te ayudamos a elegir, financiar y arrendar tu propiedad.',
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    siteName: 'GSG Inversiones',
    title: TITULO,
    description: 'Te ayudamos a elegir, financiar y arrendar tu departamento en Santiago.',
    images: ['/img/hero-santiago.jpg'],
  },
};
export const viewport: Viewport = { themeColor: '#141414' };

export default function DisenoSitio({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CL" className={fuentes} data-scroll-behavior="smooth">
      <body>
        <a className="salto" href="#contenido">Saltar al contenido</a>
        <Cabecera />
        <main id="contenido">{children}</main>
        <Pie />
        <RecordarOrigen />
      </body>
    </html>
  );
}
