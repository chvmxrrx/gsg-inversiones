import 'server-only';
import { ErrorApi } from './api';
import type { Resultado } from './tipos';

/** Ejecuta una acción y convierte los errores explicados por la API en un resultado para mostrar. */
export async function intentar<T>(accion: () => Promise<T>): Promise<Resultado<T>> {
  try {
    return { ok: true, datos: await accion() };
  } catch (error) {
    if (error instanceof ErrorApi) return { ok: false, mensaje: error.message, codigo: error.codigo, errores: error.errores };
    throw error;
  }
}
