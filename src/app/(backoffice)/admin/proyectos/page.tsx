import { ESTADOS_PROYECTO, esquemaFiltrosProyectos, formatoFecha, formatoFechaHora, formatoNumero, formatoUF, type EstadoProyecto, type Pagina, type ProyectoFila } from '@/contrato';
import type { Metadata } from 'next';
import Form from 'next/form';
import Image from 'next/image';
import Link from 'next/link';
import { NuevoProyecto } from '@/componentes/admin/nuevo-proyecto';
import { Paginas, conFiltros } from '@/componentes/admin/paginas';
import { llamarConSesion } from '@/lib/api';
import { exigirPermiso } from '@/lib/sesion';
import type { Busqueda } from '@/lib/tipos';

export const metadata: Metadata = { title: 'Proyectos' };
const RUTA = '/admin/proyectos';
const PESTANAS: { texto: string; estado?: EstadoProyecto }[] = [
  { texto: 'Todos' },
  { texto: 'Publicados', estado: 'publicado' },
  { texto: 'Borradores', estado: 'borrador' },
  { texto: 'Archivados', estado: 'archivado' },
];

export default async function PaginaProyectos({ searchParams }: { searchParams: Busqueda }) {
  const { permisos } = await exigirPermiso('proyectos:ver');
  const { estado, buscar, pagina } = esquemaFiltrosProyectos.parse(await searchParams);
  const { datos, total, paginas } = await llamarConSesion<Pagina<ProyectoFila>>(conFiltros('/proyectos', { estado, buscar, pagina: String(pagina) }));
  const puedeEditar = permisos.includes('proyectos:editar');
  return (
    <>
      <div className="encabezado">
        <div>
          <h1>Proyectos</h1>
          <p className="encabezado__detalle">{formatoNumero(total)} {total === 1 ? 'proyecto' : 'proyectos'}</p>
        </div>
        {puedeEditar && <NuevoProyecto />}
      </div>
      <div className="barra">
        <nav className="pestanas" aria-label="Estado">
          {PESTANAS.map((pestana) => (
            <Link key={pestana.texto} href={conFiltros(RUTA, { estado: pestana.estado, buscar })} aria-current={pestana.estado === estado ? 'page' : undefined}>{pestana.texto}</Link>
          ))}
        </nav>
        <Form className="buscador" action={RUTA} role="search">
          {estado && <input type="hidden" name="estado" value={estado} />}
          <input className="campo__control" type="search" name="buscar" defaultValue={buscar} placeholder="Nombre, comuna o inmobiliaria" aria-label="Buscar proyectos" />
          <button className="btn" type="submit">Buscar</button>
        </Form>
      </div>

      {datos.length === 0 ? (
        <div className="vacio">
          <h2>{buscar || estado ? 'Ningún proyecto calza con la búsqueda' : 'Aún no hay proyectos'}</h2>
          <p>{buscar || estado ? 'Prueba con otro nombre o revisa las demás pestañas.' : 'Crea el primero. Se guarda como borrador hasta que decidas publicarlo.'}</p>
          {(buscar || estado) && <Link className="btn" href={RUTA}>Quitar filtros</Link>}
        </div>
      ) : (
        <div className="lista-marco"><table className="lista">
          <thead><tr><th scope="col">Proyecto</th><th scope="col">Estado</th><th scope="col" className="secundaria">Inmobiliaria</th><th scope="col" className="numero">Desde</th><th scope="col" className="numero">Unidades</th><th scope="col">Precios vigentes</th><th scope="col" className="secundaria">Última edición</th></tr></thead>
          <tbody>
            {datos.map((proyecto) => (
              <tr key={proyecto.id}>
                <th scope="row">
                  <div className="lista__proyecto">
                    <div className="miniatura">{proyecto.imagenUrl && <Image src={proyecto.imagenUrl} alt="" fill sizes="64px" />}</div>
                    <div>
                      <Link className="lista__principal" href={`${RUTA}/${proyecto.id}`}>{proyecto.nombre}</Link>
                      <small>{proyecto.comuna}{proyecto.destacado && ', destacado'}</small>
                    </div>
                  </div>
                </th>
                <td data-columna="Estado"><div><span className={`estado estado--${proyecto.estado}`}>{ESTADOS_PROYECTO[proyecto.estado]}</span></div></td>
                <td data-columna="Inmobiliaria" className="secundaria">{proyecto.inmobiliaria ?? '—'}</td>
                <td data-columna="Desde" className="numero">{proyecto.precioDesdeUf === null ? '—' : formatoUF(proyecto.precioDesdeUf)}</td>
                <td data-columna="Unidades" className="numero">{proyecto.unidadesDisponibles === null ? '—' : formatoNumero(proyecto.unidadesDisponibles)}</td>
                <td data-columna="Precios vigentes">
                  <div>
                    {proyecto.preciosVigentesHasta === null ? '—' : proyecto.preciosVencidos
                      ? <span className="estado estado--alerta">Vencidos el {formatoFecha(proyecto.preciosVigentesHasta)}</span>
                      : <>Hasta el <span className="fecha">{formatoFecha(proyecto.preciosVigentesHasta)}</span></>}
                  </div>
                </td>
                <td data-columna="Última edición" className="secundaria"><div><span className="fecha">{formatoFechaHora(proyecto.actualizadoEn)}</span>{proyecto.actualizadoPor && <small>{proyecto.actualizadoPor}</small>}</div></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      <Paginas ruta={RUTA} filtros={{ estado, buscar }} pagina={pagina} paginas={paginas} />
    </>
  );
}
