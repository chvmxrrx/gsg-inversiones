import { REGLAS_ARCHIVO, type TipoArchivo } from '@/contrato';
import { autorizarSubida } from './acciones/proyectos';
import type { Resultado } from './tipos';

const LADO_MAXIMO = 2400;

/** Reduce la foto en el navegador: una foto de celular pesa varios MB y en pantalla basta con mucho menos. */
async function reducir(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  const contexto = lienzo.getContext('2d');
  if (!contexto) return archivo;
  contexto.fillStyle = '#fff'; // JPG no admite transparencia
  contexto.fillRect(0, 0, lienzo.width, lienzo.height);
  contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  const reducida = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, 'image/jpeg', 0.85));
  return reducida && reducida.size < archivo.size ? reducida : archivo;
}

const fallo = (mensaje: string): Resultado<never> => ({ ok: false, mensaje, errores: {} });

/** Sube un archivo directo al almacenamiento, con un permiso de un solo uso que entrega la API. */
export async function subirArchivo(proyectoId: string, tipo: TipoArchivo, archivo: File): Promise<Resultado<{ ruta: string }>> {
  let contenido: Blob = archivo;
  if (tipo !== 'documento') {
    try {
      contenido = await reducir(archivo);
    } catch {
      return fallo(`No se pudo leer "${archivo.name}". Usa una imagen JPG, PNG o WebP.`);
    }
  }
  const permiso = await autorizarSubida(proyectoId, { tipo, nombre: archivo.name, mime: contenido.type, bytes: contenido.size });
  if (!permiso.ok) return fallo(`${archivo.name}: ${Object.values(permiso.errores)[0] ?? permiso.mensaje}`);
  try {
    const respuesta = await fetch(permiso.datos.url, { method: 'PUT', headers: { 'content-type': contenido.type }, body: contenido });
    if (!respuesta.ok) throw new Error(String(respuesta.status));
  } catch {
    return fallo(`"${archivo.name}" no terminó de subir. Revisa tu conexión e inténtalo de nuevo.`);
  }
  return { ok: true, datos: { ruta: permiso.datos.ruta } };
}

export const formatosDe = (tipo: TipoArchivo): string => Object.keys(REGLAS_ARCHIVO[tipo].formatos).join(',');
