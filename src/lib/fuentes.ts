import { Bodoni_Moda, Cinzel, Inter, Montserrat } from 'next/font/google';

// Next descarga las fuentes al compilar y las sirve desde el propio sitio.
const bodoni = Bodoni_Moda({ subsets: ['latin'], weight: ['600'], variable: '--fuente-logo', display: 'swap' });
const cinzel = Cinzel({ subsets: ['latin', 'latin-ext'], weight: ['500', '600'], variable: '--fuente-titulos', display: 'swap' });
const montserrat = Montserrat({ subsets: ['latin'], weight: ['500', '600', '800'], variable: '--fuente-impacto', display: 'swap' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fuente-texto', display: 'swap' });

export const fuentes = [bodoni, cinzel, montserrat, inter].map((fuente) => fuente.variable).join(' ');
