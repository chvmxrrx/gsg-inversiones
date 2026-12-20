import { z } from 'zod';
import { COMUNAS, EQUIPAMIENTO, ESTADOS_PROYECTO, ETIQUETAS, REGLAS_ARCHIVO } from './catalogos.ts';

/**
 * Reglas de entrada de la plataforma. La web las usa para avisar mientras se escribe
 * y la API vuelve a aplicarlas: la que manda es siempre la API.
 */

// Los mensajes que no se escriben aquí también van en español.
z.config(z.locales.es());

const claves = <T extends Record<string, unknown>>(objeto: T) => Object.keys(objeto) as [keyof T & string, ...(keyof T & string)[]];

const cadena = () => z.string({ error: ({ input }) => (input === undefined || input === null ? 'Falta este dato.' : 'Debe ser un texto.') });
const texto = (maximo: number) => cadena().trim().max(maximo, `Máximo ${maximo} caracteres.`);
const textoObligatorio = (minimo: number, maximo: number, mensaje: string) => texto(maximo).min(minimo, mensaje);
const textoOpcional = (maximo: number) =>
  texto(maximo)
    .nullish()
    .transform((valor) => valor || null);

const entero = (minimo: number, maximo: number) =>
  z
    .int('Usa un número entero.')
    .min(minimo, `El mínimo es ${minimo}.`)
    .max(maximo, `El máximo es ${maximo}.`);
const decimal = (minimo: number, maximo: number) =>
  z
    .number('Escribe un número.')
    .min(minimo, `El mínimo es ${minimo}.`)
    .max(maximo, `El máximo es ${maximo}.`)
    .transform((valor) => Math.round(valor * 100) / 100);
const porcentaje = decimal(0, 100).nullable();

const correo = cadena()
  .trim()
  .toLowerCase()
  .max(160, 'Máximo 160 caracteres.')
  .pipe(z.email('Escribe un correo válido, por ejemplo nombre@dominio.cl.'));
const correoOpcional = z
  .string()
  .trim()
  .nullish()
  .transform((valor) => valor || null)
  .pipe(correo.nullable());
const telefono = texto(20).refine((valor) => {
  const digitos = valor.replace(/\D/g, '').length;
  return /^[+\d\s().-]+$/.test(valor) && digitos >= 9 && digitos <= 15;
}, 'Escribe un teléfono válido, por ejemplo +56 9 1234 5678.');
const fecha = z.iso.date('Usa una fecha válida.');

/* ---------- Sesión y usuarios ---------- */

export const esquemaIngreso = z.object({
  correo,
  clave: z.string().min(1, 'Escribe tu clave.').max(72),
});

export const esquemaClave = z
  .string()
  .min(10, 'Usa al menos 10 caracteres.')
  .max(72, 'Máximo 72 caracteres.')
  .refine((valor) => /[a-zA-ZñÑ]/.test(valor) && /\d/.test(valor), 'Combina letras y números.');

export const esquemaCambioClave = z
  .object({ actual: z.string().min(1, 'Escribe tu clave actual.').max(72), nueva: esquemaClave })
  .refine((datos) => datos.actual !== datos.nueva, { path: ['nueva'], message: 'La clave nueva debe ser distinta de la actual.' });

export const esquemaRenovacion = z.object({ tokenRenovacion: z.string().min(1).max(2000) });

const nombrePersona = textoObligatorio(2, 80, 'Escribe el nombre.');

export const esquemaUsuarioNuevo = z.object({
  nombre: nombrePersona,
  correo,
  rol: textoObligatorio(1, 40, 'Elige un rol.'),
});

export const esquemaUsuarioEdicion = z.object({
  nombre: nombrePersona.optional(),
  rol: textoObligatorio(1, 40, 'Elige un rol.').optional(),
  activo: z.boolean().optional(),
});

/* ---------- Proyectos ---------- */

const comuna = z.string().refine((valor) => COMUNAS.includes(valor), 'Elige una comuna de la lista.');

export const esquemaProyectoNuevo = z.object({
  nombre: textoObligatorio(2, 120, 'Escribe el nombre del proyecto.'),
  comuna,
});

export const esquemaTipologia = z
  .object({
    /** null en una tipología nueva. */
    id: z.uuid().nullable(),
    /** 0 es un estudio. */
    dormitorios: entero(0, 6),
    banos: entero(1, 6),
    superficieUtil: decimal(1, 1000).nullable(),
    superficieTerraza: decimal(0, 500).nullable(),
    orientacion: textoOpcional(60),
    precioDesdeUf: decimal(1, 200_000).nullable(),
    /** Precio anterior, para mostrar la rebaja. */
    precioListaUf: decimal(1, 200_000).nullable(),
    unidadesDisponibles: entero(0, 9999).nullable(),
    planoRuta: texto(200).nullable(),
  })
  .refine((t) => t.precioListaUf === null || (t.precioDesdeUf !== null && t.precioListaUf > t.precioDesdeUf), {
    path: ['precioListaUf'],
    message: 'El precio anterior debe ser mayor que el precio actual.',
  });

export const esquemaProyectoInterno = z.object({
  inmobiliaria: textoOpcional(120),
  comisionPorcentaje: porcentaje,
  comisionPlazoDias: entero(0, 1500).nullable(),
  contactoNombre: textoOpcional(80),
  contactoTelefono: textoOpcional(30),
  contactoCorreo: correoOpcional,
  preciosVigentesHasta: fecha.nullable(),
  notas: textoOpcional(4000),
});

export const esquemaProyecto = esquemaProyectoNuevo.extend({
  /** Versión que se estaba editando. Evita que dos personas se pisen los cambios. */
  version: z.int(),
  descripcion: textoOpcional(4000),
  etiqueta: z.enum(claves(ETIQUETAS)).nullable(),
  destacado: z.boolean(),
  direccion: textoOpcional(160),
  cercanias: z.array(textoObligatorio(1, 120, 'Escribe el lugar cercano.')).max(12, 'Máximo 12 lugares.'),
  entregaInmediata: z.boolean(),
  entregaAnio: entero(2020, 2050).nullable(),
  entregaSemestre: entero(1, 2).nullable(),
  avanceObra: entero(0, 100).nullable(),
  piePorcentaje: porcentaje,
  pieCuotas: entero(1, 240).nullable(),
  aportePorcentaje: porcentaje,
  descuentoPorcentaje: porcentaje,
  reservaClp: entero(0, 50_000_000).nullable(),
  arriendoGarantizadoMeses: entero(1, 240).nullable(),
  arriendoGarantizadoCondiciones: textoOpcional(1000),
  beneficioIva: z.boolean(),
  equipamiento: z.array(z.enum(EQUIPAMIENTO)),
  tipologias: z.array(esquemaTipologia).max(30, 'Máximo 30 tipologías.'),
  interno: esquemaProyectoInterno,
});

export const esquemaCambioEstado = z.object({ estado: z.enum(['publicado', 'archivado']) });

export const esquemaSubida = z
  .object({
    tipo: z.enum(claves(REGLAS_ARCHIVO)),
    nombre: textoObligatorio(1, 200, 'El archivo no tiene nombre.'),
    mime: z.string().max(120),
    bytes: z.int().positive('El archivo está vacío.'),
  })
  .superRefine((archivo, contexto) => {
    const regla = REGLAS_ARCHIVO[archivo.tipo];
    if (!(archivo.mime in regla.formatos)) {
      const aceptados = [...new Set(Object.values(regla.formatos))].join(', ').toUpperCase();
      contexto.addIssue({ code: 'custom', path: ['mime'], message: `Formato no admitido. Usa ${aceptados}.` });
    }
    if (archivo.bytes > regla.maximoMB * 1024 * 1024) {
      contexto.addIssue({ code: 'custom', path: ['bytes'], message: `El archivo supera los ${regla.maximoMB} MB.` });
    }
  });

export const esquemaArchivoSubido = z.object({ ruta: textoObligatorio(1, 200, 'Falta la ruta.'), nombre: texto(200).optional() });
export const esquemaOrdenImagenes = z.object({ orden: z.array(z.uuid()).max(100) });

/* ---------- Listados ---------- */

/** Un filtro vacío en la dirección (?dormitorios=) equivale a no filtrar. */
const sinVacio = (valor: unknown) => (valor === '' ? undefined : valor);
const pagina = z.coerce.number().int().min(1).max(10_000).catch(1);
const busqueda = z.string().trim().max(80).optional().catch(undefined);

/** Filtros del sitio público. Un valor inválido en la dirección se ignora, no rompe la página. */
export const esquemaFiltrosPublicos = z.object({
  comuna: z.string().max(60).optional().catch(undefined),
  dormitorios: z.preprocess(sinVacio, z.coerce.number().int().min(0).max(6).optional()).catch(undefined),
  precioHasta: z.coerce.number().positive().max(200_000).optional().catch(undefined),
  entrega: z
    .union([z.literal('inmediata'), z.coerce.number().int().min(2020).max(2050)])
    .optional()
    .catch(undefined),
  orden: z.enum(['destacados', 'menor-precio', 'mayor-precio', 'entrega']).catch('destacados'),
  pagina,
});

export const esquemaFiltrosProyectos = z.object({
  estado: z.enum(claves(ESTADOS_PROYECTO)).optional().catch(undefined),
  buscar: busqueda,
  pagina,
});

export const esquemaFiltrosLeads = z.object({
  origen: z.string().max(60).optional().catch(undefined),
  buscar: busqueda,
  pagina,
});

/* ---------- Leads ---------- */

export const esquemaUtm = z.object({
  source: textoOpcional(150),
  medium: textoOpcional(150),
  campaign: textoOpcional(150),
  term: textoOpcional(150),
  content: textoOpcional(150),
});

/** Lo que acepta POST /v1/leads, tanto del sitio como de los canales externos. */
export const esquemaLead = z.object({
  nombre: textoObligatorio(2, 80, 'Escribe tu nombre.'),
  telefono,
  correo: correoOpcional,
  rentaLiquida: entero(1, 999_999_999).nullish(),
  comuna: textoOpcional(60),
  /** Dirección del proyecto en el sitio, por ejemplo 'edificio-parque-nunoa'. */
  proyecto: textoOpcional(100),
  mensaje: textoOpcional(1000),
  campania: textoOpcional(150),
  utm: esquemaUtm.nullish(),
  pagina: textoOpcional(500),
  referente: textoOpcional(500),
  /** Identificador del canal. Si se repite, el lead no se duplica. */
  idExterno: textoOpcional(150),
  consentimiento: z.boolean().optional(),
});

/** Formulario del sitio: pide más que la API, porque aquí responde una persona. */
export const esquemaFormularioContacto = esquemaLead
  .pick({ nombre: true, telefono: true, proyecto: true, utm: true, pagina: true, referente: true })
  .extend({
    rentaLiquida: z.int().min(1, 'Escribe tu renta líquida mensual en pesos.').max(999_999_999, 'Revisa el monto.'),
    comuna: textoObligatorio(1, 60, 'Elige una comuna.'),
    consentimiento: z.literal(true, 'Necesitamos tu autorización para contactarte.'),
  });

/* ---------- Tipos derivados ---------- */

export type DatosIngreso = z.output<typeof esquemaIngreso>;
export type DatosCambioClave = z.output<typeof esquemaCambioClave>;
export type DatosUsuarioNuevo = z.output<typeof esquemaUsuarioNuevo>;
export type DatosUsuarioEdicion = z.output<typeof esquemaUsuarioEdicion>;
export type DatosProyectoNuevo = z.output<typeof esquemaProyectoNuevo>;
export type DatosProyecto = z.output<typeof esquemaProyecto>;
export type DatosProyectoInterno = z.output<typeof esquemaProyectoInterno>;
export type DatosTipologia = z.output<typeof esquemaTipologia>;
export type DatosSubida = z.output<typeof esquemaSubida>;
export type DatosLead = z.output<typeof esquemaLead>;
export type DatosFormularioContacto = z.output<typeof esquemaFormularioContacto>;
export type FiltrosPublicos = z.output<typeof esquemaFiltrosPublicos>;
export type FiltrosProyectos = z.output<typeof esquemaFiltrosProyectos>;
export type FiltrosLeads = z.output<typeof esquemaFiltrosLeads>;

/** Convierte los errores de Zod en { campo: mensaje }, con el primer mensaje de cada campo. */
export function erroresPorCampo(problemas: readonly { path?: readonly unknown[] | undefined; message: string }[]): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const problema of problemas) {
    const campo = (problema.path ?? [])
      .map((parte) => (typeof parte === 'object' && parte !== null && 'key' in parte ? String(parte.key) : String(parte)))
      .join('.');
    errores[campo] ??= problema.message;
  }
  return errores;
}
