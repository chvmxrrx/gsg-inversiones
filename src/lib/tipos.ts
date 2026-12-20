/** Respuesta de una acción de servidor. */
export type Resultado<T = void> =
  | { ok: true; datos: T }
  | { ok: false; mensaje: string; codigo?: string; errores: Record<string, string> };

export type Busqueda = Promise<Record<string, string | string[] | undefined>>;
