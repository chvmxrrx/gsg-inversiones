import { esquemaFiltrosLeads, formatoCLP, formatoFechaHora, formatoNumero, type PaginaLeads } from '@/contrato';
import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { Paginas, conFiltros } from '@/componentes/admin/paginas';
import { llamarConSesion } from '@/lib/api';
import { exigirPermiso } from '@/lib/sesion';
import type { Busqueda } from '@/lib/tipos';

export const metadata: Metadata = { title: 'Leads' };
const RUTA = '/admin/leads';

export default async function PaginaLeads({ searchParams }: { searchParams: Busqueda }) {
  await exigirPermiso('leads:ver');
  const { origen, buscar, pagina } = esquemaFiltrosLeads.parse(await searchParams);
  const { datos, total, paginas, origenes } = await llamarConSesion<PaginaLeads>(conFiltros('/leads', { origen, buscar, pagina: String(pagina) }));
  return (
    <>
      <div className="encabezado">
        <div>
          <h1>Leads</h1>
          <p className="encabezado__detalle">{total === 0 ? 'Contactos del sitio y de la publicidad.' : `${formatoNumero(total)} ${total === 1 ? 'contacto' : 'contactos'} del sitio y de la publicidad.`}</p>
        </div>
      </div>
      <div className="barra">
        <nav className="pestanas" aria-label="Origen">
          {[undefined, ...origenes].map((opcion) => (
            <Link key={opcion ?? 'todos'} href={conFiltros(RUTA, { origen: opcion, buscar })} aria-current={opcion === (origen || undefined) ? 'page' : undefined}>
              {opcion === undefined ? 'Todos' : nombreOrigen(opcion)}
            </Link>
          ))}
        </nav>
        <Form className="buscador" action={RUTA} role="search">
          {origen && <input type="hidden" name="origen" value={origen} />}
          <input className="campo__control" type="search" name="buscar" defaultValue={buscar} placeholder="Nombre, teléfono, comuna o campaña" aria-label="Buscar leads" />
          <button className="btn" type="submit">Buscar</button>
        </Form>
      </div>

      {datos.length === 0 ? (
        <div className="vacio">
          <h2>{buscar || origen ? 'Ningún lead calza con la búsqueda' : 'Aún no hay leads'}</h2>
          <p>{buscar || origen ? 'Prueba con otro nombre o quita los filtros.' : 'Aparecerán aquí cuando alguien complete el formulario del sitio o llegue desde una campaña.'}</p>
          {(buscar || origen) && <Link className="btn" href={RUTA}>Quitar filtros</Link>}
        </div>
      ) : (
        <div className="lista-marco"><table className="lista">
          <thead><tr><th scope="col">Nombre</th><th scope="col">Teléfono</th><th scope="col">Interés</th><th scope="col" className="numero">Renta líquida</th><th scope="col">Origen</th><th scope="col">Recibido</th></tr></thead>
          <tbody>
            {datos.map((lead) => (
              <tr key={lead.id}>
                <th scope="row">{lead.nombre}{lead.correo && <small>{lead.correo}</small>}</th>
                <td data-columna="Teléfono"><a className="lista__principal" href={`tel:${lead.telefono.replace(/[^\d+]/g, '')}`}>{lead.telefono}</a></td>
                <td data-columna="Interés">
                  <div>
                    {lead.proyecto ? <Link className="lista__principal" href={`/admin/proyectos/${lead.proyecto.id}`}>{lead.proyecto.nombre}</Link> : (lead.comuna ?? '—')}
                    {lead.proyecto && lead.comuna && <small>{lead.comuna}</small>}
                    {lead.mensaje && <small>{lead.mensaje}</small>}
                  </div>
                </td>
                <td data-columna="Renta líquida" className="numero">{lead.rentaLiquida === null ? '—' : formatoCLP(lead.rentaLiquida)}</td>
                <td data-columna="Origen"><div>{nombreOrigen(lead.origen)}{lead.campania && <small>{lead.campania}</small>}</div></td>
                <td data-columna="Recibido"><span className="fecha">{formatoFechaHora(lead.creadoEn)}</span></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      <Paginas ruta={RUTA} filtros={{ origen, buscar }} pagina={pagina} paginas={paginas} />
    </>
  );
}

/** 'web' -> 'Sitio web', 'google-ads' -> 'Google ads' */
function nombreOrigen(origen: string): string {
  if (origen === 'web') return 'Sitio web';
  const texto = origen.replace(/[-_]+/g, ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
