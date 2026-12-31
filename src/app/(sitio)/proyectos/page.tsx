import { esquemaFiltrosPublicos, formatoNumero, type FiltrosPublicos } from '@/contrato';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Contacto } from '@/componentes/sitio/contacto';
import { Filtros } from '@/componentes/sitio/filtros';
import { ProveedorRenta } from '@/componentes/sitio/renta';
import { TarjetaProyecto } from '@/componentes/sitio/tarjeta-proyecto';
import { leerOpciones, leerProyectos } from '@/lib/publico';
import type { Busqueda } from '@/lib/tipos';
import { entorno } from '@/lib/entorno';

const consultaDe = (filtros: Partial<FiltrosPublicos>): URLSearchParams => {
  const consulta = new URLSearchParams();
  for (const [nombre, valor] of Object.entries(filtros)) {
    const esPredeterminado = (nombre === 'pagina' && valor === 1) || (nombre === 'orden' && valor === 'destacados');
    if (valor !== undefined && valor !== '' && !esPredeterminado) consulta.set(nombre, String(valor));
  }
  return consulta;
};

export async function generateMetadata({ searchParams }: { searchParams: Busqueda }): Promise<Metadata> {
  const { comuna } = esquemaFiltrosPublicos.parse(await searchParams);
  const donde = comuna ? ` en ${comuna}` : '';
  return {
    title: `Departamentos nuevos${donde}`,
    description: `Departamentos nuevos para invertir${donde || ' en Santiago y regiones'}: precios en UF, tipologías, entrega y condiciones comerciales.`,
    alternates: { canonical: comuna ? `/proyectos?${new URLSearchParams({ comuna })}` : '/proyectos' },
  };
}

export default async function PaginaProyectos({ searchParams }: { searchParams: Busqueda }) {
  const filtros = esquemaFiltrosPublicos.parse(await searchParams);
  const apiConfigurada = entorno.apiConfigurada;
  const [{ datos, total, pagina, paginas }, opciones] = await Promise.all([leerProyectos(consultaDe(filtros)), leerOpciones()]);
  const irA = (destino: number) => `/proyectos?${consultaDe({ ...filtros, pagina: destino })}`;
  const hayFiltros = consultaDe({ ...filtros, pagina: 1, orden: 'destacados' }).size > 0;

  return (
    <ProveedorRenta>
      <section className="portadilla" aria-labelledby="listado-titulo">
        <div className="container">
          <h1 id="listado-titulo">{filtros.comuna ? `Proyectos en ${filtros.comuna}` : 'Proyectos'}</h1>
          <p className="entradilla">Departamentos nuevos seleccionados por ubicación, conectividad y potencial de arriendo.</p>
        </div>
      </section>
      <section className="seccion seccion--clara seccion--listado" aria-label="Resultados">
        <div className="container">
          {apiConfigurada ? (
            <>
              <Filtros key={consultaDe(filtros).toString()} filtros={filtros} opciones={opciones} />
              <p className="listado__total" role="status">
                {total === 0 ? 'Ningún proyecto calza con estos filtros.' : `${formatoNumero(total)} ${total === 1 ? 'proyecto' : 'proyectos'}`}
                {hayFiltros && <Link className="enlace enlace--oscuro" href="/proyectos">Quitar filtros</Link>}
              </p>
              <ul className="tarjetas" role="list">
                {datos.map((proyecto, indice) => (
                  <li key={proyecto.slug}><TarjetaProyecto proyecto={proyecto} prioridad={indice < 3} /></li>
                ))}
              </ul>
              {paginas > 1 && (
                <nav className="paginacion" aria-label="Páginas de resultados">
                  {pagina > 1 && <Link className="enlace enlace--oscuro" href={irA(pagina - 1)} rel="prev">Anterior</Link>}
                  <span>Página {pagina} de {paginas}</span>
                  {pagina < paginas && <Link className="enlace enlace--oscuro" href={irA(pagina + 1)} rel="next">Siguiente</Link>}
                </nav>
              )}
            </>
          ) : (
            <p className="listado__total" role="status">El catálogo estará disponible cuando conectemos el backend.</p>
          )}
        </div>
      </section>
      <Contacto />
    </ProveedorRenta>
  );
}
