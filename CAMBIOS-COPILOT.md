# Cambios realizados por Copilot

## Vista previa sin backend

- El frontend puede compilarse con `API_URL` y `WEB_CLAVE` vacías, para permitir una publicación temporal sin backend.
- La portada y el sitemap no consultan la API en ese modo; el catálogo de proyectos muestra un mensaje informativo.
- El formulario de leads y el backoffice indican que requieren conectar el backend. El enlace a WhatsApp permanece disponible.
- `SITIO_URL` usa la URL pública de Netlify como alternativa cuando no está definida.
- Si solo se configura una de `API_URL` o `WEB_CLAVE`, la configuración se considera incompleta y se muestra un error claro.

## Archivos relacionados

- `src/lib/entorno.ts`, `src/lib/publico.ts`: detección del modo sin API y respuestas vacías para los datos públicos.
- `src/app/(sitio)/page.tsx`, `src/app/(sitio)/proyectos/page.tsx`, `src/app/sitemap.ts`: presentación sin catálogo y sitemap básico.
- `src/componentes/sitio/contacto.tsx`, `src/lib/contacto.ts`: formulario desactivado sin backend; WhatsApp sigue activo.
- `src/proxy.ts`, `src/app/(backoffice)/ingresar/page.tsx`: acceso al backoffice desactivado durante la vista previa.
- `.env.example`, `scripts/preparar-local.mjs`, `docs/guia.md`, `docs/despliegue.md`: configuración y pasos de despliegue documentados.

No se cambiaron los estilos ni la estructura visual existente de la portada.
