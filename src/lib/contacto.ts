'use server';

import { erroresPorCampo, esquemaFormularioContacto, formatoCLP, leerMonto } from '@/contrato';
import { llamar } from './api';
import { entorno } from './entorno';
import { enlaceWhatsApp } from './whatsapp';
import { intentar } from './resultado';

export type EstadoContacto =
  | { tipo: 'inicial' }
  | { tipo: 'error'; mensaje: string; errores: Record<string, string>; valores: Record<string, string> }
  | { tipo: 'enviado'; whatsapp: string };

/** Recibe el formulario del sitio, lo guarda en la API y prepara el mensaje de WhatsApp. */
export async function enviarContacto(_anterior: EstadoContacto, formulario: FormData): Promise<EstadoContacto> {
  const texto = (campo: string) => String(formulario.get(campo) ?? '').trim();
  const valores = { nombre: texto('nombre'), telefono: texto('telefono'), renta: texto('renta'), comuna: texto('comuna'), consentimiento: texto('consentimiento') };

  if (!entorno.apiConfigurada) {
    return { tipo: 'error', mensaje: 'El formulario no está disponible todavía. Escríbenos por WhatsApp.', errores: {}, valores };
  }

  // Campo invisible para las personas: si llega con datos, lo llenó un programa.
  if (texto('sitio_web')) return { tipo: 'enviado', whatsapp: enlaceWhatsApp('Hola, GSG Inversiones.') };

  const datos = esquemaFormularioContacto.safeParse({
    nombre: valores.nombre,
    telefono: valores.telefono,
    rentaLiquida: leerMonto(valores.renta),
    comuna: valores.comuna,
    proyecto: texto('proyecto'),
    consentimiento: valores.consentimiento === 'si',
    utm: leerJson(texto('utm')),
    pagina: texto('pagina').slice(0, 500),
    referente: texto('referente').slice(0, 500),
  });
  if (!datos.success) {
    return { tipo: 'error', mensaje: 'Revisa los datos marcados.', errores: erroresPorCampo(datos.error.issues), valores };
  }

  const envio = await intentar(() => llamar('/leads', { metodo: 'POST', cuerpo: datos.data, conIp: true }));
  if (!envio.ok) return { tipo: 'error', mensaje: envio.mensaje, errores: envio.errores, valores };

  const { nombre, telefono, rentaLiquida, comuna } = datos.data;
  const nombreProyecto = texto('nombre_proyecto').slice(0, 120);
  const mensaje = [
    'Hola, GSG Inversiones. Quiero agendar una asesoría.',
    `Nombre: ${nombre}`,
    `Teléfono: ${telefono}`,
    `Renta líquida: ${formatoCLP(rentaLiquida)}`,
    `Comuna de interés: ${comuna}`,
    ...(nombreProyecto ? [`Proyecto: ${nombreProyecto}`] : []),
  ].join('\n');
  return { tipo: 'enviado', whatsapp: enlaceWhatsApp(mensaje) };
}

function leerJson(texto: string): unknown {
  try {
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}
