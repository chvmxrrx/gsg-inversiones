import '@/estilos/tokens.css';
import '@/estilos/admin.css';
import '@/estilos/editor.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { fuentes } from '@/lib/fuentes';

export const metadata: Metadata = {
  title: { default: 'Backoffice GSG', template: '%s | Backoffice GSG' },
  robots: { index: false, follow: false },
};

export default function DisenoBackoffice({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CL" className={fuentes}>
      <body>{children}</body>
    </html>
  );
}
