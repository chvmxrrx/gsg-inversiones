import { formatoNumero, leerNumero, type DatosProyecto, type Etiqueta, type ProyectoCompleto } from '@/contrato';

/**
 * El editor trabaja con textos, tal como se escriben, y los convierte al guardar.
 * Así un número a medio escribir no se pierde ni cambia solo.
 */
export interface TipologiaFormulario {
  /** Identifica la fila en pantalla, también antes de guardarla. */
  clave: string;
  id: string | null;
  dormitorios: string;
  banos: string;
  superficieUtil: string;
  superficieTerraza: string;
  orientacion: string;
  precioDesdeUf: string;
  precioListaUf: string;
  unidadesDisponibles: string;
  planoRuta: string | null;
  planoUrl: string | null;
}

export interface FormularioProyecto {
  nombre: string;
  comuna: string;
  descripcion: string;
  etiqueta: Etiqueta | '';
  destacado: boolean;
  direccion: string;
  /** Un lugar por línea. */
  cercanias: string;
  entregaInmediata: boolean;
  entregaAnio: string;
  entregaSemestre: string;
  avanceObra: string;
  piePorcentaje: string;
  pieCuotas: string;
  aportePorcentaje: string;
  descuentoPorcentaje: string;
  reservaClp: string;
  arriendoGarantizadoMeses: string;
  arriendoGarantizadoCondiciones: string;
  beneficioIva: boolean;
  equipamiento: DatosProyecto['equipamiento'];
  tipologias: TipologiaFormulario[];
  interno: {
    inmobiliaria: string;
    comisionPorcentaje: string;
    comisionPlazoDias: string;
    contactoNombre: string;
    contactoTelefono: string;
    contactoCorreo: string;
    preciosVigentesHasta: string;
    notas: string;
  };
}

const comoTexto = (valor: number | null): string => (valor === null ? '' : formatoNumero(valor));

export const aFormulario = (p: ProyectoCompleto): FormularioProyecto => ({
  nombre: p.nombre,
  comuna: p.comuna,
  descripcion: p.descripcion ?? '',
  etiqueta: p.etiqueta ?? '',
  destacado: p.destacado,
  direccion: p.direccion ?? '',
  cercanias: p.cercanias.join('\n'),
  entregaInmediata: p.entregaInmediata,
  entregaAnio: p.entregaAnio === null ? '' : String(p.entregaAnio),
  entregaSemestre: p.entregaSemestre === null ? '' : String(p.entregaSemestre),
  avanceObra: comoTexto(p.avanceObra),
  piePorcentaje: comoTexto(p.piePorcentaje),
  pieCuotas: comoTexto(p.pieCuotas),
  aportePorcentaje: comoTexto(p.aportePorcentaje),
  descuentoPorcentaje: comoTexto(p.descuentoPorcentaje),
  reservaClp: comoTexto(p.reservaClp),
  arriendoGarantizadoMeses: comoTexto(p.arriendoGarantizadoMeses),
  arriendoGarantizadoCondiciones: p.arriendoGarantizadoCondiciones ?? '',
  beneficioIva: p.beneficioIva,
  equipamiento: p.equipamiento,
  tipologias: p.tipologias.map((t) => ({
    clave: t.id,
    id: t.id,
    dormitorios: String(t.dormitorios),
    banos: String(t.banos),
    superficieUtil: comoTexto(t.superficieUtil),
    superficieTerraza: comoTexto(t.superficieTerraza),
    orientacion: t.orientacion ?? '',
    precioDesdeUf: comoTexto(t.precioDesdeUf),
    precioListaUf: comoTexto(t.precioListaUf),
    unidadesDisponibles: comoTexto(t.unidadesDisponibles),
    planoRuta: t.planoRuta,
    planoUrl: t.planoUrl,
  })),
  interno: {
    inmobiliaria: p.interno.inmobiliaria ?? '',
    comisionPorcentaje: comoTexto(p.interno.comisionPorcentaje),
    comisionPlazoDias: comoTexto(p.interno.comisionPlazoDias),
    contactoNombre: p.interno.contactoNombre ?? '',
    contactoTelefono: p.interno.contactoTelefono ?? '',
    contactoCorreo: p.interno.contactoCorreo ?? '',
    preciosVigentesHasta: p.interno.preciosVigentesHasta ?? '',
    notas: p.interno.notas ?? '',
  },
});

/** Convierte lo escrito en datos para la API. Señala los números que no se entienden. */
export function aDatos(f: FormularioProyecto, version: number): { datos: DatosProyecto; errores: Record<string, string> } {
  const errores: Record<string, string> = {};
  const numero = (campo: string, texto: string): number | null => {
    const valor = leerNumero(texto);
    if (!Number.isNaN(valor)) return valor;
    errores[campo] = 'Escribe un número, por ejemplo 2.390 o 45,5.';
    return null;
  };
  const texto = (valor: string) => valor.trim() || null;

  const datos: DatosProyecto = {
    version,
    nombre: f.nombre,
    comuna: f.comuna,
    descripcion: texto(f.descripcion),
    etiqueta: f.etiqueta || null,
    destacado: f.destacado,
    direccion: texto(f.direccion),
    cercanias: f.cercanias.split('\n').map((linea) => linea.trim()).filter(Boolean),
    entregaInmediata: f.entregaInmediata,
    entregaAnio: f.entregaInmediata ? null : numero('entregaAnio', f.entregaAnio),
    entregaSemestre: f.entregaInmediata || !f.entregaSemestre ? null : Number(f.entregaSemestre),
    avanceObra: numero('avanceObra', f.avanceObra),
    piePorcentaje: numero('piePorcentaje', f.piePorcentaje),
    pieCuotas: numero('pieCuotas', f.pieCuotas),
    aportePorcentaje: numero('aportePorcentaje', f.aportePorcentaje),
    descuentoPorcentaje: numero('descuentoPorcentaje', f.descuentoPorcentaje),
    reservaClp: numero('reservaClp', f.reservaClp),
    arriendoGarantizadoMeses: numero('arriendoGarantizadoMeses', f.arriendoGarantizadoMeses),
    arriendoGarantizadoCondiciones: texto(f.arriendoGarantizadoCondiciones),
    beneficioIva: f.beneficioIva,
    equipamiento: f.equipamiento,
    tipologias: f.tipologias.map((t, indice) => ({
      id: t.id,
      dormitorios: Number(t.dormitorios),
      banos: Number(t.banos),
      superficieUtil: numero(`tipologias.${indice}.superficieUtil`, t.superficieUtil),
      superficieTerraza: numero(`tipologias.${indice}.superficieTerraza`, t.superficieTerraza),
      orientacion: texto(t.orientacion),
      precioDesdeUf: numero(`tipologias.${indice}.precioDesdeUf`, t.precioDesdeUf),
      precioListaUf: numero(`tipologias.${indice}.precioListaUf`, t.precioListaUf),
      unidadesDisponibles: numero(`tipologias.${indice}.unidadesDisponibles`, t.unidadesDisponibles),
      planoRuta: t.planoRuta,
    })),
    interno: {
      inmobiliaria: texto(f.interno.inmobiliaria),
      comisionPorcentaje: numero('interno.comisionPorcentaje', f.interno.comisionPorcentaje),
      comisionPlazoDias: numero('interno.comisionPlazoDias', f.interno.comisionPlazoDias),
      contactoNombre: texto(f.interno.contactoNombre),
      contactoTelefono: texto(f.interno.contactoTelefono),
      contactoCorreo: texto(f.interno.contactoCorreo),
      preciosVigentesHasta: f.interno.preciosVigentesHasta || null,
      notas: texto(f.interno.notas),
    },
  };
  return { datos, errores };
}
