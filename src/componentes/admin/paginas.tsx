import Link from 'next/link';

interface Props {
  ruta: string;
  filtros: Record<string, string | undefined>;
  pagina: number;
  paginas: number;
}

export const conFiltros = (ruta: string, filtros: Record<string, string | undefined>): string => {
  const consulta = new URLSearchParams(Object.entries(filtros).filter((par): par is [string, string] => Boolean(par[1])));
  return consulta.size > 0 ? `${ruta}?${consulta}` : ruta;
};

export function Paginas({ ruta, filtros, pagina, paginas }: Props) {
  if (paginas <= 1) return null;
  return (
    <nav className="paginas" aria-label="Páginas">
      {pagina > 1 && <Link className="btn" href={conFiltros(ruta, { ...filtros, pagina: String(pagina - 1) })}>Anterior</Link>}
      <span>Página {pagina} de {paginas}</span>
      {pagina < paginas && <Link className="btn" href={conFiltros(ruta, { ...filtros, pagina: String(pagina + 1) })}>Siguiente</Link>}
    </nav>
  );
}
