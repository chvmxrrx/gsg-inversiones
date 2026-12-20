/** Formatos de Chile para precios, fechas y nombres. Se usan igual en el sitio y en el backoffice. */

const ZONA = 'America/Santiago';
const numero = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 });
const entero = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });

export const formatoNumero = (valor: number): string => numero.format(valor);
export const formatoUF = (valor: number): string => `UF ${numero.format(valor)}`;
export const formatoCLP = (valor: number): string => `$${entero.format(Math.round(valor))}`;
export const formatoPorcentaje = (valor: number): string => `${numero.format(valor)}%`;

/** '1.800.000' -> 1800000. Vacío o sin dígitos -> 0 */
export const leerMonto = (texto: string): number => Number(texto.replace(/\D/g, '').slice(0, 9));

/** Fecha de hoy en Chile, como AAAA-MM-DD. */
export const hoyEnChile = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(new Date());

/** '2026-12-20' -> '20-12-2026' */
export const formatoFecha = (fecha: string): string => fecha.slice(0, 10).split('-').reverse().join('-');

/** Fecha y hora de un instante ISO, en hora de Chile. */
export const formatoFechaHora = (iso: string): string =>
  new Intl.DateTimeFormat('es-CL', { timeZone: ZONA, dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' }).format(new Date(iso));

export const nombreDormitorios = (dormitorios: number): string =>
  dormitorios === 0 ? 'Estudio' : `${dormitorios} dormitorio${dormitorios === 1 ? '' : 's'}`;

/** 'Estudio', '1D+1B', '2D+2B' */
export const nombreTipologia = ({ dormitorios, banos }: { dormitorios: number; banos: number }): string =>
  dormitorios === 0 ? 'Estudio' : `${dormitorios}D+${banos}B`;

export interface Entrega {
  entregaInmediata: boolean;
  entregaAnio: number | null;
  entregaSemestre: number | null;
}

export const textoEntrega = ({ entregaInmediata, entregaAnio, entregaSemestre }: Entrega): string | null => {
  if (entregaInmediata) return 'Entrega inmediata';
  if (!entregaAnio) return null;
  return entregaSemestre ? `Entrega ${entregaSemestre}º semestre ${entregaAnio}` : `Entrega ${entregaAnio}`;
};

/** 'Edificio Ñuñoa II' -> 'edificio-nunoa-ii' */
export const slugificar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);

/**
 * Lee un número escrito a mano en formato chileno. Vacío es null y lo que no es un número es NaN.
 * '2.390' -> 2390 | '2.390,5' -> 2390.5 | '45,25' -> 45.25 | '45.25' -> 45.25
 */
export function leerNumero(texto: string): number | null {
  const limpio = texto.replace(/\s|uf|%|\$/gi, '');
  if (!limpio) return null;
  const conMiles = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(limpio);
  const normal = conMiles ? limpio.replace(/\./g, '').replace(',', '.') : limpio.replace(',', '.');
  return /^\d+(\.\d+)?$/.test(normal) ? Number(normal) : Number.NaN;
}
