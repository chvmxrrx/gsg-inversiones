import 'server-only';
import { entorno } from './entorno';

/** Enlace con un mensaje listo. Sin número configurado, WhatsApp pide elegir el destinatario. */
export const enlaceWhatsApp = (mensaje: string): string => `https://wa.me/${entorno.whatsapp}?text=${encodeURIComponent(mensaje)}`;
