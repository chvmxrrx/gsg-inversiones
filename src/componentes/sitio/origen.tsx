'use client';

import { useEffect } from 'react';

const CLAVE = 'gsg-origen';
const PARAMETROS = ['source', 'medium', 'campaign', 'term', 'content'] as const;

export interface Origen {
  utm: Partial<Record<(typeof PARAMETROS)[number], string>> | null;
  pagina: string;
  referente: string;
}

/**
 * Recuerda, solo durante la visita, la página de llegada y la campaña del anuncio (parámetros utm).
 * El formulario los envía con el contacto para saber qué publicidad funciona.
 */
export function RecordarOrigen() {
  useEffect(() => {
    try {
      const consulta = new URLSearchParams(window.location.search);
      const utm = Object.fromEntries(PARAMETROS.flatMap((p) => (consulta.get(`utm_${p}`) ? [[p, consulta.get(`utm_${p}`)]] : [])));
      const conCampania = Object.keys(utm).length > 0;
      if (sessionStorage.getItem(CLAVE) && !conCampania) return;
      const origen: Origen = { utm: conCampania ? utm : null, pagina: window.location.pathname, referente: document.referrer };
      sessionStorage.setItem(CLAVE, JSON.stringify(origen));
    } catch {
      // Sin almacenamiento disponible el contacto se envía igual, sin la campaña.
    }
  }, []);
  return null;
}

export function leerOrigen(): Origen | null {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null') as Origen | null;
  } catch {
    return null;
  }
}
