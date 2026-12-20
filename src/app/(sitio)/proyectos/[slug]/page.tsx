import { ETIQUETAS, formatoCLP, formatoFecha, formatoNumero, formatoPorcentaje, formatoUF, nombreTipologia, textoEntrega, type ProyectoPublico } from '@/contrato';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Contacto } from '@/componentes/sitio/contacto';
import { Foto } from '@/componentes/sitio/foto';
import { Mapa } from '@/componentes/sitio/mapa';
import { ProveedorRenta } from '@/componentes/sitio/renta';
import { leerProyecto, leerUf } from '@/lib/publico';

type Props = { params: Promise<{ slug: string }> };

// Las fichas se generan en la primera visita y se renuevan cuando el backoffice guarda cambios.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const proyecto = await leerProyecto((await params).slug);
  if (!proyecto) return { title: 'Proyecto no disponible' };
  const precio = proyecto.precioDesdeUf === null ? '' : ` desde ${formatoUF(proyecto.precioDesdeUf)}`;
  const description = `Departamentos en ${proyecto.comuna}${precio}. ${textoEntrega(proyecto) ?? ''}`.trim();
  return {
    title: `${proyecto.nombre}, ${proyecto.comuna}`,
    description,
    alternates: { canonical: `/proyectos/${proyecto.slug}` },
    openGraph: { title: `${proyecto.nombre}, ${proyecto.comuna}`, description, ...(proyecto.imagenUrl && { images: [proyecto.imagenUrl] }) },
  };
}

export default async function FichaProyecto({ params }: Props) {
  const { slug } = await params;
  const [proyecto, uf] = await Promise.all([leerProyecto(slug), leerUf()]);
  if (!proyecto) notFound();

  const entrega = textoEntrega(proyecto);
  const condiciones = condicionesDe(proyecto);
  const [portada = null, ...galeria] = proyecto.imagenes;
  const enPesos = (valor: number) => (uf ? formatoCLP(valor * uf.valor) : null);

  return (
    <ProveedorRenta>
      <section className="portadilla" aria-labelledby="ficha-titulo">
        <div className="container ficha__portada">
          <div>
            <p className="ficha__ruta"><Link href="/proyectos">Proyectos</Link> / <Link href={`/proyectos?${new URLSearchParams({ comuna: proyecto.comuna })}`}>{proyecto.comuna}</Link></p>
            <h1 id="ficha-titulo">{proyecto.nombre}</h1>
            <p className="entradilla">{[proyecto.direccion, proyecto.comuna].filter(Boolean).join(', ')}</p>
          </div>
          <dl className="ficha__claves">
            {proyecto.precioDesdeUf !== null && (
              <div>
                <dt>Desde</dt>
                <dd className="ficha__precio">
                  {formatoUF(proyecto.precioDesdeUf)}
                  {proyecto.precioListaUf !== null && <s><span className="solo-lector">Antes </span>{formatoUF(proyecto.precioListaUf)}</s>}
                </dd>
                {uf && <dd className="nota">{enPesos(proyecto.precioDesdeUf)} aprox.</dd>}
              </div>
            )}
            {entrega && <div><dt>Entrega</dt><dd>{entrega.replace(/^Entrega /, '').replace(/^i/, 'I')}</dd></div>}
            {proyecto.avanceObra !== null && !proyecto.entregaInmediata && <div><dt>Avance de obra</dt><dd>{formatoPorcentaje(proyecto.avanceObra)}</dd></div>}
          </dl>
        </div>
      </section>

      <section className="seccion seccion--clara seccion--ficha" aria-label="Detalle del proyecto">
        <div className="container ficha">
          <div className="ficha__foto">
            <Foto src={portada} etiqueta={`Foto ${proyecto.nombre}`} alt={`${proyecto.nombre}, en ${proyecto.comuna}`} proporcion="16-10" sizes="(min-width: 1024px) 760px, 100vw" prioridad />
            {proyecto.etiqueta && <p className="marca">{ETIQUETAS[proyecto.etiqueta]}</p>}
          </div>
          {galeria.length > 0 && (
            <ul className="galeria" role="list" aria-label="Más fotos" tabIndex={0}>
              {galeria.map((url, indice) => (
                <li key={url}><Foto src={url} etiqueta="Foto del proyecto" alt={`${proyecto.nombre}, foto ${indice + 2}`} proporcion="4-3" sizes="320px" /></li>
              ))}
            </ul>
          )}

          <div className="ficha__cuerpo">
            {proyecto.descripcion && <Bloque titulo="El proyecto"><p className="ficha__descripcion">{proyecto.descripcion}</p></Bloque>}

            <Bloque titulo="Departamentos">
              <div className="tabla-marco" tabIndex={0} role="region" aria-label="Tipologías y precios">
                <table className="tabla">
                  <thead><tr><th scope="col">Tipo</th><th scope="col">Superficie</th><th scope="col" className="tabla__ancha">Orientación</th><th scope="col" className="tabla__ancha">Disponibles</th><th scope="col">Desde</th></tr></thead>
                  <tbody>
                    {proyecto.tipologias.map((t) => (
                      <tr key={t.id}>
                        <th scope="row">
                          {nombreTipologia(t)}
                          {/* En pantallas angostas, para que el precio no quede fuera de la vista. */}
                          <small className="tabla__angosta">{[t.orientacion, t.unidadesDisponibles !== null && `${t.unidadesDisponibles} disponibles`].filter(Boolean).join(', ')}</small>
                          {t.planoUrl && <a className="enlace enlace--oscuro" href={t.planoUrl} target="_blank" rel="noopener noreferrer">Ver plano<span className="solo-lector"> de {nombreTipologia(t)}</span></a>}
                        </th>
                        <td>
                          {t.superficieUtil === null ? '—' : `${formatoNumero(t.superficieUtil)} m²`}
                          {t.superficieTerraza ? <small>+ {formatoNumero(t.superficieTerraza)} m² de terraza</small> : null}
                        </td>
                        <td className="tabla__ancha">{t.orientacion ?? '—'}</td>
                        <td className="tabla__ancha">{t.unidadesDisponibles ?? '—'}</td>
                        <td>
                          {t.precioDesdeUf === null ? 'Consultar' : <strong>{formatoUF(t.precioDesdeUf)}</strong>}
                          {t.precioListaUf !== null && <s><span className="solo-lector">Antes </span>{formatoUF(t.precioListaUf)}</s>}
                          {t.precioDesdeUf !== null && uf && <small>{enPesos(t.precioDesdeUf)}</small>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="ficha__aviso">
                Precios referenciales, sujetos a disponibilidad y a confirmación.
                {proyecto.preciosActualizadosEn && <> Actualizados el <span className="fecha">{formatoFecha(proyecto.preciosActualizadosEn)}</span>.</>}
                {uf && <> Equivalencia con la UF del <span className="fecha">{formatoFecha(uf.fecha)}</span>: {formatoCLP(uf.valor)}.</>}
              </p>
            </Bloque>

            {proyecto.equipamiento.length > 0 && (
              <Bloque titulo="Equipamiento"><ul className="equipamiento">{proyecto.equipamiento.map((item) => <li key={item}>{item}</li>)}</ul></Bloque>
            )}

            {(proyecto.direccion || proyecto.cercanias.length > 0) && (
              <Bloque titulo="Ubicación">
                {proyecto.cercanias.length > 0 && <ul className="cercanias">{proyecto.cercanias.map((lugar) => <li key={lugar}>{lugar}</li>)}</ul>}
                {proyecto.direccion && <Mapa direccion={`${proyecto.direccion}, ${proyecto.comuna}, Chile`} />}
              </Bloque>
            )}
          </div>

          <aside className="ficha__lateral" aria-label="Condiciones comerciales">
            {condiciones.length > 0 && (
              <>
                <h2>Condiciones</h2>
                <dl className="condiciones">
                  {condiciones.map(({ nombre, valor, detalle }) => (
                    <div key={nombre}><dt>{nombre}</dt><dd>{valor}</dd>{detalle && <dd className="condiciones__detalle">{detalle}</dd>}</div>
                  ))}
                </dl>
              </>
            )}
            <a className="boton boton--primario boton--ancho" href="#contacto">Quiero evaluarlo</a>
          </aside>
        </div>
      </section>

      <Contacto proyecto={{ slug: proyecto.slug, nombre: proyecto.nombre, comuna: proyecto.comuna }} />
    </ProveedorRenta>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="ficha__bloque"><h2>{titulo}</h2>{children}</div>;
}

interface Condicion { nombre: string; valor: string; detalle?: string | null }

function condicionesDe(p: ProyectoPublico): Condicion[] {
  const lista: (Condicion | false)[] = [
    p.piePorcentaje !== null && { nombre: 'Pie', valor: formatoPorcentaje(p.piePorcentaje), detalle: p.pieCuotas ? `Hasta en ${p.pieCuotas} cuotas` : null },
    p.aportePorcentaje !== null && p.aportePorcentaje > 0 && { nombre: 'Aporte al pie', valor: formatoPorcentaje(p.aportePorcentaje), detalle: 'Lo entrega la inmobiliaria' },
    p.descuentoPorcentaje !== null && p.descuentoPorcentaje > 0 && { nombre: 'Descuento', valor: `Hasta ${formatoPorcentaje(p.descuentoPorcentaje)}` },
    p.reservaClp !== null && p.reservaClp > 0 && { nombre: 'Reserva', valor: formatoCLP(p.reservaClp) },
    p.arriendoGarantizadoMeses !== null && { nombre: 'Arriendo garantizado', valor: `${p.arriendoGarantizadoMeses} ${p.arriendoGarantizadoMeses === 1 ? 'mes' : 'meses'}`, detalle: p.arriendoGarantizadoCondiciones },
    p.beneficioIva && { nombre: 'Beneficio de IVA', valor: 'Disponible', detalle: 'Según la normativa vigente al firmar' },
  ];
  return lista.filter((c) => c !== false);
}
