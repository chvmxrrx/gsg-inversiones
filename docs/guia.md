# Guía del proyecto

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta el sitio y el backoffice, y los recarga al cambiar el código |
| `npm run build` y `npm start` | Compilan y ejecutan producción; sin API activa el modo de vista previa |
| `npm run lint` y `npm run typecheck` | Revisan el código y los tipos |
| `npm run test:e2e` | Pruebas con navegador. Usa Edge y levanta el backend si está apagado |
| `npm run contrato:revisar` | Avisa si el contrato cambió en el backend |
| `npm run contrato:actualizar` | Copia el contrato desde el backend |

Si el backend no está en `../gsg-backend`, indica su carpeta en la variable `BACKEND`.

## Configuración

`npm run preparar` crea `.env.local` a partir de `.env.example`. Nunca se sube al repositorio.

| Variable | Para qué |
|---|---|
| `API_URL` | Dirección de la API |
| `WEB_CLAVE` | Identifica a este proyecto ante la API. Debe ser la misma del backend |
| `SITIO_URL` | Dirección pública, para buscadores y enlaces compartidos |
| `ARCHIVOS_URL` | Dirección de Supabase, de donde salen las fotos |
| `WHATSAPP_NUMERO` | Número de contacto, solo dígitos. Vacío, WhatsApp pide elegir el destinatario |

Todas son del servidor: ninguna llega al navegador. Después de cambiar una, reinicia `npm run dev`.
`API_URL` y `WEB_CLAVE` se configuran juntas. Si ambas quedan vacías, se puede compilar una vista previa sin catálogo, formulario ni backoffice; WhatsApp sigue disponible.

## Cómo funciona

- **Sesión.** El acceso se guarda en cookies que el navegador no puede leer y que solo se envían a `/admin`. Se renueva solo, en `src/proxy.ts`.
- **Permisos.** Las pantallas ocultan lo que la persona no puede usar, pero quien decide es la API, en cada operación.
- **Caché.** Las páginas públicas se guardan cinco minutos. Al guardar, publicar o archivar un proyecto, el backoffice descarta esa caché y el cambio se ve de inmediato. Si la API se cae, la portada y las fichas ya visitadas se siguen mostrando.
- **Estilos.** CSS propio, sin librerías. En el backoffice, lo claro es lo que se publica y lo oscuro es interno.

## El contrato

`src/contrato` es una copia del backend: validaciones, tipos, permisos y formatos. Si hay que cambiar algo, se cambia allá y después se copia con `npm run contrato:actualizar`. `npm run typecheck` señala lo que hay que ajustar aquí.

## Dónde tocar cada cosa

| Para… | Edita |
|---|---|
| Cambiar los textos de la portada | `src/app/(sitio)/page.tsx` |
| Cambiar colores o tipografías | `src/estilos/tokens.css` y `src/lib/fuentes.ts` |
| Cambiar la política de privacidad | `src/app/(sitio)/privacidad/page.tsx` |
| Agregar un módulo al menú del backoffice | `MODULOS`, en `src/app/(backoffice)/admin/layout.tsx` |

## Reemplazar las fotos del sitio

Copia cada archivo en `public/img` con este nombre. Aparece sin cambiar código.

| Archivo | Dónde se ve |
|---|---|
| `hero-santiago.jpg` | Portada, y al compartir el sitio |
| `aprende-errores.jpg`, `aprende-renta.jpg`, `aprende-sin-pie.jpg` | Sección Aprende |
| `testimonio-notaria.jpg` | Testimonio |

Las fotos de los proyectos se suben desde el backoffice. La foto de cada comuna en la portada es la de su proyecto destacado.

## Problemas frecuentes

| Qué ves | Qué hacer |
|---|---|
| "No pudimos cargar esta página" | La API está apagada. Ejecuta `npm run dev` en `gsg-backend` |
| "El contrato cambió en el backend" | `npm run contrato:actualizar` y después `npm run typecheck` |
| "Falta la clave del canal" al enviar el formulario | `WEB_CLAVE` no es la misma del backend |
| "Este proyecto usa Node 24" | `nvm use 24` |
| La primera carga de una página es lenta | En desarrollo, cada página se compila al abrirla. Después es inmediata. No ocurre en la versión publicada |
| "Demasiados intentos" al ingresar | Espera un minuto. El límite es de 10 por minuto |
