import type { Entrega } from './formato.ts';

export interface DatosPublicables extends Entrega {
  arriendoGarantizadoMeses: number | null;
  arriendoGarantizadoCondiciones: string | null;
  tipologias: readonly { precioDesdeUf: number | null }[];
}

/**
 * Lo que le falta a un proyecto para publicarse. Vacío significa que está listo.
 * El backoffice lo muestra mientras se edita y la API lo exige al publicar.
 */
export function faltantesParaPublicar(proyecto: DatosPublicables): string[] {
  const faltantes: string[] = [];
  if (!proyecto.entregaInmediata && !proyecto.entregaAnio) faltantes.push('Indica la entrega: inmediata o el año estimado.');
  if (proyecto.tipologias.length === 0) faltantes.push('Agrega al menos una tipología.');
  else if (proyecto.tipologias.some((t) => t.precioDesdeUf === null)) faltantes.push('Completa el precio de todas las tipologías.');
  if (proyecto.arriendoGarantizadoMeses && !proyecto.arriendoGarantizadoCondiciones) {
    faltantes.push('Explica las condiciones del arriendo garantizado.');
  }
  return faltantes;
}
