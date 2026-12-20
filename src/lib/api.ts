import 'server-only';
import type { RespuestaError } from '@/contrato';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE_ACCESO } from './cookies';
import { entorno } from './entorno';

/** Error que la API explicó. El mensaje está escrito para mostrarse a la persona. */
export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
    readonly codigo?: string,
    readonly errores: Record<string, string> = {},
  ) {
    super(mensaje);
  }
}

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  cuerpo?: unknown;
  token?: string;
  /** Envía la IP del visitante, para que la API limite los intentos por persona. */
  conIp?: boolean;
  cache?: { segundos: number; etiquetas: string[] };
}

export async function llamar<T>(ruta: string, { metodo = 'GET', cuerpo, token, conIp, cache }: Opciones = {}): Promise<T> {
  const cabeceras = new Headers({ 'x-clave': entorno.webClave });
  if (token) cabeceras.set('authorization', `Bearer ${token}`);
  if (cuerpo !== undefined) cabeceras.set('content-type', 'application/json');
  if (conIp) cabeceras.set('x-cliente-ip', await ipVisitante());

  let respuesta: Response;
  try {
    respuesta = await fetch(`${entorno.apiUrl}/v1${ruta}`, {
      method: metodo,
      headers: cabeceras,
      ...(cuerpo !== undefined && { body: JSON.stringify(cuerpo) }),
      ...(cache ? { next: { revalidate: cache.segundos, tags: cache.etiquetas } } : { cache: 'no-store' as const }),
    });
  } catch {
    throw new ErrorApi(503, 'No hay conexión con el servidor. Intenta de nuevo en unos minutos.');
  }
  if (respuesta.status === 204) return undefined as T;
  const contenido: unknown = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const error = contenido as Partial<RespuestaError> | null;
    const mensaje = respuesta.status >= 500 ? 'El servidor no pudo completar la acción. Intenta de nuevo en unos minutos.' : error?.message;
    throw new ErrorApi(respuesta.status, mensaje ?? 'No se pudo completar la acción.', error?.errorCode, error?.errores);
  }
  return contenido as T;
}

/** Llama a la API con la sesión de quien usa el backoffice. Sin sesión válida, lleva al ingreso. */
export async function llamarConSesion<T>(ruta: string, opciones: Omit<Opciones, 'token' | 'cache'> = {}): Promise<T> {
  const token = (await cookies()).get(COOKIE_ACCESO)?.value;
  if (!token) redirect('/ingresar');
  try {
    return await llamar<T>(ruta, { ...opciones, token });
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 401) redirect('/ingresar?motivo=vencida');
    if (error instanceof ErrorApi && error.codigo === 'CAMBIAR_CLAVE') redirect('/admin/cuenta');
    throw error;
  }
}

async function ipVisitante(): Promise<string> {
  const cabeceras = await headers();
  return cabeceras.get('x-real-ip') ?? cabeceras.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
}
