import type { EstadoProyecto, Etiqueta } from './catalogos.ts';
import type { DatosProyecto, DatosProyectoInterno } from './esquemas.ts';
import type { Permiso } from './permisos.ts';

/** Respuestas de la API. */

export interface Pagina<T> {
  datos: T[];
  total: number;
  pagina: number;
  paginas: number;
}

/** Cuerpo de cualquier error de la API. */
export interface RespuestaError {
  statusCode: number;
  message: string;
  errorCode?: string;
  errores?: Record<string, string>;
}

export interface Uf {
  fecha: string;
  valor: number;
}

/* ---------- Sesión y usuarios ---------- */

export interface UsuarioSesion {
  id: string;
  nombre: string;
  correo: string;
  rol: { id: string; nombre: string };
  permisos: Permiso[];
  debeCambiarClave: boolean;
}

export interface Sesion {
  tokenAcceso: string;
  tokenRenovacion: string;
  usuario: UsuarioSesion;
}

export interface Rol {
  id: string;
  nombre: string;
  descripcion: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: { id: string; nombre: string };
  activo: boolean;
  debeCambiarClave: boolean;
  ultimoIngresoEn: string | null;
  creadoEn: string;
}

/** La clave temporal se entrega una sola vez y no se guarda. */
export interface UsuarioConClave {
  usuario: Usuario;
  claveTemporal: string;
}

/* ---------- Proyectos: lo que ve cualquier visitante ---------- */

export interface TipologiaPublica {
  id: string;
  dormitorios: number;
  banos: number;
  superficieUtil: number | null;
  superficieTerraza: number | null;
  orientacion: string | null;
  precioDesdeUf: number | null;
  precioListaUf: number | null;
  unidadesDisponibles: number | null;
  planoUrl: string | null;
}

export interface ProyectoResumen {
  slug: string;
  nombre: string;
  comuna: string;
  etiqueta: Etiqueta | null;
  destacado: boolean;
  imagenUrl: string | null;
  entregaInmediata: boolean;
  entregaAnio: number | null;
  entregaSemestre: number | null;
  precioDesdeUf: number | null;
  precioListaUf: number | null;
  dormitorios: number[];
  descuentoPorcentaje: number | null;
  aportePorcentaje: number | null;
}

export interface ProyectoPublico extends ProyectoResumen {
  region: string;
  descripcion: string | null;
  direccion: string | null;
  cercanias: string[];
  avanceObra: number | null;
  piePorcentaje: number | null;
  pieCuotas: number | null;
  reservaClp: number | null;
  arriendoGarantizadoMeses: number | null;
  arriendoGarantizadoCondiciones: string | null;
  beneficioIva: boolean;
  equipamiento: string[];
  preciosActualizadosEn: string | null;
  imagenes: string[];
  tipologias: TipologiaPublica[];
}

export interface ComunaConProyectos {
  comuna: string;
  proyectos: number;
  precioDesdeUf: number | null;
  imagenUrl: string | null;
}

/** Valores que tienen al menos un resultado, para no ofrecer filtros vacíos. */
export interface OpcionesFiltro {
  comunas: string[];
  dormitorios: number[];
  entregas: number[];
  hayEntregaInmediata: boolean;
}

/* ---------- Proyectos: backoffice ---------- */

export interface ProyectoFila {
  id: string;
  slug: string;
  nombre: string;
  comuna: string;
  estado: EstadoProyecto;
  destacado: boolean;
  imagenUrl: string | null;
  inmobiliaria: string | null;
  precioDesdeUf: number | null;
  tipologias: number;
  unidadesDisponibles: number | null;
  preciosVigentesHasta: string | null;
  preciosVencidos: boolean;
  actualizadoEn: string;
  actualizadoPor: string | null;
}

export interface ImagenProyecto {
  id: string;
  url: string;
}

export interface DocumentoProyecto {
  id: string;
  nombre: string;
  bytes: number;
  creadoEn: string;
}

type TipologiaEditable = DatosProyecto['tipologias'][number] & { id: string; planoUrl: string | null };

export interface ProyectoCompleto extends Omit<DatosProyecto, 'tipologias' | 'interno'> {
  id: string;
  slug: string;
  estado: EstadoProyecto;
  /** Un proyecto que ya se publicó se archiva; uno que nunca se publicó se puede eliminar. */
  publicadoEn: string | null;
  preciosActualizadosEn: string | null;
  preciosVencidos: boolean;
  tipologias: TipologiaEditable[];
  interno: DatosProyectoInterno;
  imagenes: ImagenProyecto[];
  documentos: DocumentoProyecto[];
  creadoEn: string;
  creadoPor: string | null;
  actualizadoEn: string;
  actualizadoPor: string | null;
}

export interface SubidaAutorizada {
  ruta: string;
  url: string;
}

/* ---------- Leads ---------- */

export interface Lead {
  id: string;
  nombre: string;
  telefono: string;
  correo: string | null;
  rentaLiquida: number | null;
  comuna: string | null;
  proyecto: { id: string; nombre: string } | null;
  mensaje: string | null;
  origen: string;
  campania: string | null;
  creadoEn: string;
}

export interface PaginaLeads extends Pagina<Lead> {
  origenes: string[];
}
