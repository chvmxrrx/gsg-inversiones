/**
 * Permisos de la plataforma. Cada ruta de la API exige uno.
 * Qué permisos tiene cada rol se guarda en la base (tabla rol_permisos),
 * así que crear un rol nuevo no requiere cambiar código.
 */
export const PERMISOS = [
  'usuarios:gestionar',
  'proyectos:ver',
  'proyectos:editar',
  'proyectos:publicar',
  'proyectos:eliminar',
  'leads:ver',
] as const;

export type Permiso = (typeof PERMISOS)[number];
