# Despliegue del frontend

Para habilitar el catálogo, el formulario y el backoffice, publica primero el backend siguiendo la guía de `gsg-backend`. La vista previa de Netlify sin backend se describe más abajo.

## Antes de abrirlo al público

- [ ] **Política de privacidad**: completar los datos entre corchetes y revisarla con un abogado.
- [ ] **Contenido**: fotos, testimonio, artículos y los textos entre corchetes de la portada.
- [ ] **Número de WhatsApp**.
- [ ] Los pendientes del backend: correo y verificación en dos pasos.

## 1. GitHub

Crea un repositorio privado y vacío para el frontend, y sube el código:

```bash
git remote add origin https://github.com/TU-CUENTA/gsg-frontend.git
git push -u origin main
```

## 2. Vercel

1. Importa el repositorio. Vercel reconoce Next.js y no hay que cambiar la configuración de compilación.
2. Agrega las variables:

   | Variable | Valor |
   |---|---|
   | `API_URL` | `https://TU-API.onrender.com` |
   | `WEB_CLAVE` | La misma de Render |
   | `SITIO_URL` | La dirección pública, por ejemplo `https://www.tudominio.cl` |
   | `ARCHIVOS_URL` | La dirección del proyecto de Supabase |
   | `WHATSAPP_NUMERO` | El número, solo dígitos |

3. Publica. Para usar tu dominio, agrégalo en **Settings > Domains** y sigue sus instrucciones.

## Vista previa en Netlify sin backend

Para publicar solo el frontend mientras se prepara el backend:

1. Importa este repositorio en Netlify y conserva el comando `npm run build`.
2. Configura `WHATSAPP_NUMERO` en **Site configuration > Environment variables**.
3. Deja `API_URL` y `WEB_CLAVE` sin configurar. No agregues valores de ejemplo con `localhost`.
4. Opcionalmente, configura `SITIO_URL` con la URL pública del sitio. Si no, se usa la URL que Netlify proporciona durante el build.
5. Vuelve a desplegar.

En esta vista previa, la portada y el diseño están disponibles, el catálogo aparece vacío, el formulario y el backoffice informan que requieren el backend, y el contacto por WhatsApp sigue funcionando. Para habilitar el sitio completo, configura `API_URL` y `WEB_CLAVE` con los valores del backend y asegúrate de que esté disponible durante el build.

## 3. Comprobar

- [ ] La portada y el listado abren, aunque todavía sin proyectos.
- [ ] Entras al backoffice y te pide cambiar la clave.
- [ ] Creas un proyecto con una foto, lo publicas y aparece en el sitio.
- [ ] Envías el formulario y el contacto aparece en Leads.

## Publicar cambios

Cada cambio en la rama `main` se publica solo. Si depende de un cambio del backend, publica primero el backend.

Para volver atrás, Vercel permite restaurar una versión anterior desde su panel.

Revisa cada mes `npm outdated`: Next.js publica parches de seguridad con frecuencia.
