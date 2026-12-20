# GSG Inversiones: frontend

Sitio público y pantallas del backoffice, en Next.js. Las reglas del negocio y los datos están en otro repositorio, `gsg-backend`. Este proyecto solo se comunica con su API y no accede a la base de datos.

| Carpeta | Qué contiene |
|---|---|
| `src/app/(sitio)` | Páginas públicas |
| `src/app/(backoffice)` | Ingreso y pantallas de administración |
| `src/componentes` | Piezas de ambas partes |
| `src/lib` | Conexión con la API, sesión y acciones |
| `src/estilos` | Colores, tipografías y estilos |
| `src/contrato` | Copia de las validaciones y tipos del backend. **No se edita aquí** |
| `e2e` | Pruebas con navegador |

## Probar en tu equipo

Necesitas [Node 24](https://nodejs.org) y el backend encendido. Lo más simple es tener las dos carpetas una al lado de la otra:

```
GSGINVERSIONES/
  gsg-backend/
  gsg-frontend/
```

Con el backend ya corriendo, en otra terminal:

```bash
nvm use 24            # si usas nvm
npm install
npm run preparar      # toma la configuración del backend local
npm run dev
```

- Sitio: <http://localhost:3000>
- Backoffice: <http://localhost:3000/ingresar>

Las cuentas de ejemplo están en el README de `gsg-backend`.

## Documentación

- [Guía del proyecto](docs/guia.md): comandos, configuración, cómo funciona y dónde tocar cada cosa.
- [Despliegue](docs/despliegue.md): cómo publicarlo en Vercel.

Los requerimientos, la arquitectura general y la evolución a CRM están en la carpeta `docs` de `gsg-backend`.
