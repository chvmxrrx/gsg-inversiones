export const COOKIE_ACCESO = 'gsg_acceso';
export const COOKIE_RENOVACION = 'gsg_renovacion';

const UNA_SEMANA = 60 * 60 * 24 * 7;

/** Las cookies de sesión no son legibles desde el navegador y solo se envían al backoffice. */
export const opcionesCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/admin',
  maxAge: UNA_SEMANA,
} as const;
