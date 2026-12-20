/** Listas cerradas que comparten los formularios, los filtros y la API. */

export const COMUNAS_POR_REGION = {
  Metropolitana: [
    'Alhué', 'Buin', 'Calera de Tango', 'Cerrillos', 'Cerro Navia', 'Colina', 'Conchalí', 'Curacaví',
    'El Bosque', 'El Monte', 'Estación Central', 'Huechuraba', 'Independencia', 'Isla de Maipo',
    'La Cisterna', 'La Florida', 'La Granja', 'La Pintana', 'La Reina', 'Lampa', 'Las Condes',
    'Lo Barnechea', 'Lo Espejo', 'Lo Prado', 'Macul', 'Maipú', 'María Pinto', 'Melipilla', 'Ñuñoa',
    'Padre Hurtado', 'Paine', 'Pedro Aguirre Cerda', 'Peñaflor', 'Peñalolén', 'Pirque', 'Providencia',
    'Pudahuel', 'Puente Alto', 'Quilicura', 'Quinta Normal', 'Recoleta', 'Renca', 'San Bernardo',
    'San Joaquín', 'San José de Maipo', 'San Miguel', 'San Pedro', 'San Ramón', 'Santiago',
    'Talagante', 'Tiltil', 'Vitacura',
  ],
  'Arica y Parinacota': ['Arica'],
  Tarapacá: ['Alto Hospicio', 'Iquique'],
  Antofagasta: ['Antofagasta', 'Calama'],
  Atacama: ['Copiapó'],
  Coquimbo: ['Coquimbo', 'La Serena'],
  Valparaíso: [
    'Algarrobo', 'Concón', 'El Quisco', 'Los Andes', 'Quillota', 'Quilpué', 'San Antonio',
    'San Felipe', 'Valparaíso', 'Villa Alemana', 'Viña del Mar',
  ],
  "O'Higgins": ['Machalí', 'Rancagua'],
  Maule: ['Curicó', 'Linares', 'Talca'],
  Ñuble: ['Chillán', 'Chillán Viejo'],
  Biobío: [
    'Chiguayante', 'Concepción', 'Coronel', 'Hualpén', 'Los Ángeles', 'Penco', 'San Pedro de la Paz',
    'Talcahuano', 'Tomé',
  ],
  'La Araucanía': ['Padre Las Casas', 'Pucón', 'Temuco', 'Villarrica'],
  'Los Ríos': ['Valdivia'],
  'Los Lagos': ['Castro', 'Osorno', 'Puerto Montt', 'Puerto Varas'],
  Aysén: ['Coyhaique'],
  Magallanes: ['Punta Arenas'],
} as const satisfies Record<string, readonly string[]>;

export const COMUNAS: readonly string[] = Object.values(COMUNAS_POR_REGION).flat();

export const regionDeComuna = (comuna: string): string | null =>
  Object.entries(COMUNAS_POR_REGION).find(([, comunas]) => (comunas as readonly string[]).includes(comuna))?.[0] ?? null;

export const EQUIPAMIENTO = [
  'Piscina', 'Quincho', 'Gimnasio', 'Cowork', 'Sala multiuso', 'Sala gourmet', 'Lavandería',
  'Áreas verdes', 'Juegos infantiles', 'Terraza panorámica', 'Bicicletero',
  'Estacionamiento de visitas', 'Conserjería 24 horas', 'Ascensores', 'Termopaneles',
  'Acepta mascotas', 'Permite arriendo por días',
] as const;

export const ETIQUETAS = { nuevo: 'Nuevo', foco: 'Foco', lanzamiento: 'Lanzamiento' } as const;
export type Etiqueta = keyof typeof ETIQUETAS;

export const ESTADOS_PROYECTO = { borrador: 'Borrador', publicado: 'Publicado', archivado: 'Archivado' } as const;
export type EstadoProyecto = keyof typeof ESTADOS_PROYECTO;

export const ORIENTACIONES = ['Norte', 'Nororiente', 'Oriente', 'Suroriente', 'Sur', 'Surponiente', 'Poniente', 'Norponiente'] as const;

/** Archivos que acepta cada tipo de subida. */
export const REGLAS_ARCHIVO = {
  imagen: { maximoMB: 10, formatos: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } },
  plano: { maximoMB: 10, formatos: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } },
  documento: {
    maximoMB: 40,
    formatos: {
      'application/pdf': 'pdf',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'image/jpeg': 'jpg',
      'image/png': 'png',
    },
  },
} as const satisfies Record<string, { maximoMB: number; formatos: Record<string, string> }>;
export type TipoArchivo = keyof typeof REGLAS_ARCHIVO;

export const MAXIMO_IMAGENES = 30;
