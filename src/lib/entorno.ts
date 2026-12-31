import 'server-only';

const exigir = (nombre: string): string => {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable ${nombre}. Revisa .env.example.`);
  return valor;
};

/** Configuración del servidor. Ninguno de estos valores llega al navegador. */
export const entorno = {
  get apiConfigurada() {
    const apiUrl = process.env.API_URL?.trim();
    const webClave = process.env.WEB_CLAVE?.trim();
    if (Boolean(apiUrl) !== Boolean(webClave)) {
      throw new Error('Configura API_URL y WEB_CLAVE juntas, o deja ambas vacías para publicar una vista previa sin backend.');
    }
    return Boolean(apiUrl && webClave);
  },
  get apiUrl() {
    return exigir('API_URL').replace(/\/$/, '');
  },
  get webClave() {
    return exigir('WEB_CLAVE');
  },
  get sitioUrl() {
    return (process.env.SITIO_URL || process.env.URL || 'http://localhost:3000').replace(/\/$/, '');
  },
  /** Vacío mientras no se defina: el enlace abre WhatsApp sin destinatario. */
  get whatsapp() {
    return (process.env.WHATSAPP_NUMERO ?? '').replace(/\D/g, '');
  },
};
