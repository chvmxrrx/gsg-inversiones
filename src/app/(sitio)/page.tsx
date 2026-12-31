import { formatoUF } from '@/contrato';
import Link from 'next/link';
import { Contacto } from '@/componentes/sitio/contacto';
import { Foto } from '@/componentes/sitio/foto';
import { ProveedorRenta } from '@/componentes/sitio/renta';
import { Simulador } from '@/componentes/sitio/simulador';
import { leerComunas } from '@/lib/publico';
import { entorno } from '@/lib/entorno';

const COMUNAS_EN_PORTADA = 5;

const BENEFICIOS = [
  { titulo: 'Compra sin pie', texto: 'Alternativas para invertir sin abono inicial. [Condiciones y requisitos]' },
  { titulo: 'Arriendo garantizado', texto: 'Proyectos con arriendo garantizado hasta 4 años. [Proyectos que aplican]' },
  { titulo: 'Asesoría completa', texto: 'Desde la evaluación de tu renta hasta la firma en notaría y la entrega.' },
];

const PASOS = [
  { numeral: 'I', titulo: 'Asesoría', texto: 'Revisamos tu renta, tus objetivos y tu capacidad de inversión.' },
  { numeral: 'II', titulo: 'Selección', texto: 'Te proponemos proyectos según comuna, precio y rentabilidad.' },
  { numeral: 'III', titulo: 'Financiamiento', texto: 'Gestionamos el crédito hipotecario y te guiamos hasta la firma en notaría.' },
  { numeral: 'IV', titulo: 'Entrega y arriendo', texto: 'Recibes tu departamento y te apoyamos para arrendarlo.' },
];

// Los artículos se enlazan cuando existan. Las fotos van en public/img con estos nombres.
const ARTICULOS = [
  { foto: '/img/aprende-errores.jpg', etiqueta: 'Foto departamento chico', alt: 'Interior de un departamento de pocos metros cuadrados', titulo: 'Los 4 errores más comunes al invertir en departamentos chicos' },
  { foto: '/img/aprende-renta.jpg', etiqueta: 'Foto asesoría de renta', alt: 'Persona revisando sus finanzas para invertir en una propiedad', titulo: '¿Ganas más de $1.600.000 y aún no inviertes en propiedades?' },
  { foto: '/img/aprende-sin-pie.jpg', etiqueta: 'Foto compra sin pie', alt: 'Entrega de llaves de un departamento nuevo', titulo: 'Compra sin pie: cómo funciona y quién puede acceder' },
];

export default async function Portada() {
  const comunas = (await leerComunas()).slice(0, COMUNAS_EN_PORTADA);
  return (
    <ProveedorRenta>
      <section className="hero" id="inicio" aria-labelledby="hero-titulo">
        <Foto className="hero__foto" src="/img/hero-santiago.jpg" etiqueta="Foto Santiago y cordillera" alt="Vista de Santiago de Chile con la cordillera de los Andes al fondo" sizes="100vw" prioridad />
        <div className="container hero__contenido">
          <p className="eyebrow">Gestión · Soluciones · Growth</p>
          {/* \u00AD permite cortar las palabras largas solo en pantallas angostas. */}
          <h1 id="hero-titulo">{'Invierte en propie\u00ADdades con acompaña\u00ADmiento en cada etapa'}</h1>
          <p className="entradilla">Asesoría en compra, venta e inversión inmobiliaria en Santiago. Te ayudamos a elegir, financiar y arrendar tu departamento.</p>
          <div className="hero__acciones">
            <a className="boton boton--primario" href="#simulador">¿Cuánto te alcanza?</a>
            <a className="boton boton--secundario" href="#proyectos">Ver proyectos</a>
          </div>
        </div>
      </section>

      <section className="seccion seccion--calida" aria-label="Beneficios">
        <div className="container beneficios">
          {BENEFICIOS.map(({ titulo, texto }, indice) => (
            <article className="beneficio" key={titulo}>
              <p className="beneficio__numero" aria-hidden="true">0{indice + 1}</p>
              <h2 className="beneficio__titulo">{titulo}</h2>
              <p>{texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="seccion seccion--clara" id="proyectos" aria-labelledby="proyectos-titulo">
        <div className="container">
          <div className="encabezado encabezado--doble">
            <div>
              <p className="eyebrow">Proyectos por comuna</p>
              <h2 id="proyectos-titulo">Tu próxima inversión</h2>
            </div>
            <div className="encabezado__texto">
              <p>Departamentos seleccionados por ubicación, conectividad y potencial de arriendo.</p>
              <Link className="enlace enlace--oscuro" href="/proyectos">Ver todos los proyectos</Link>
            </div>
          </div>
          {comunas.length > 0 ? (
            <ul className="proyectos" role="list">
              {comunas.map(({ comuna, precioDesdeUf, imagenUrl }) => (
                <li key={comuna}>
                  <Link className="proyecto" href={`/proyectos?${new URLSearchParams({ comuna })}`}>
                    <Foto src={imagenUrl} etiqueta={`Foto ${comuna}`} alt={`Proyecto de departamentos en ${comuna}`} proporcion="4-5" sizes="(min-width: 1024px) 220px, (min-width: 760px) 33vw, 50vw" />
                    <h3 className="proyecto__comuna">{comuna}</h3>
                    <p className="proyecto__precio">{precioDesdeUf === null ? 'Consulta el precio' : `Desde ${formatoUF(precioDesdeUf)}`}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {entorno.apiConfigurada
                ? 'Pronto publicaremos nuevos proyectos. Escríbenos y te contamos qué alternativas hay hoy.'
                : 'Vista previa: el catálogo de proyectos estará disponible cuando conectemos el backend.'}
            </p>
          )}
        </div>
      </section>

      <section className="seccion seccion--oscura" id="simulador" aria-labelledby="simulador-titulo">
        <div className="container dos-columnas">
          <div>
            <h2 className="impacto" id="simulador-titulo">
              <span className="impacto__linea">Cuánto ganas…</span>
              <span className="impacto__linea impacto__linea--bronce">…qué te alcanza</span>
            </h2>
            <p className="entradilla">Elige tu renta líquida mensual y te mostramos el dividendo que podrías destinar a tu inversión.</p>
          </div>
          <Simulador />
        </div>
      </section>

      <section className="seccion seccion--clara" id="proceso" aria-labelledby="proceso-titulo">
        <div className="container">
          <div className="encabezado">
            <p className="eyebrow">Cómo trabajamos</p>
            <h2 id="proceso-titulo">Te acompañamos en cada etapa</h2>
          </div>
          <ol className="pasos" role="list">
            {PASOS.map(({ numeral, titulo, texto }) => (
              <li className="paso" key={numeral}>
                <p className="paso__numeral" aria-hidden="true">{numeral}</p>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="seccion seccion--calida" id="aprende" aria-labelledby="aprende-titulo">
        <div className="container">
          <div className="encabezado">
            <p className="eyebrow">¿Sabías qué?</p>
            <h2 id="aprende-titulo">Aprende a invertir</h2>
          </div>
          <div className="articulos">
            {ARTICULOS.map(({ foto, etiqueta, alt, titulo }) => (
              <article className="articulo" key={foto}>
                <Foto src={foto} etiqueta={etiqueta} alt={alt} proporcion="16-10" sizes="(min-width: 760px) 33vw, 100vw" />
                <h3>{titulo}</h3>
                <p className="articulo__pronto">Disponible pronto</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion seccion--clara" aria-labelledby="testimonio-titulo">
        <div className="container dos-columnas dos-columnas--centro">
          <Foto src="/img/testimonio-notaria.jpg" etiqueta="Foto entrega en notaría" alt="Cliente de GSG Inversiones en la entrega de su departamento en notaría" proporcion="4-3" sizes="(min-width: 1024px) 50vw, 100vw" />
          <div>
            <h2 className="eyebrow" id="testimonio-titulo">Clientes que ya invirtieron</h2>
            <figure className="testimonio">
              <blockquote>“[Testimonio real de un cliente sobre su experiencia con GSG]”</blockquote>
              <figcaption>
                <span className="testimonio__nombre">[Nombre del cliente]</span>
                <span>[Comuna del departamento]</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <Contacto />
    </ProveedorRenta>
  );
}
