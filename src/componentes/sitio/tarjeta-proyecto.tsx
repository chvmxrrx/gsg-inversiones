import { ETIQUETAS, formatoUF, textoEntrega, type ProyectoResumen } from '@/contrato';
import Link from 'next/link';
import { Foto } from './foto';

/** [0, 1, 2] -> 'Estudio, 1 y 2 dormitorios' */
function textoDormitorios(dormitorios: number[]): string {
  const numeros = dormitorios.filter((d) => d > 0);
  const lista = new Intl.ListFormat('es', { type: 'conjunction' });
  const conNumero = numeros.length > 0 ? `${lista.format(numeros.map(String))} ${numeros.at(-1) === 1 ? 'dormitorio' : 'dormitorios'}` : '';
  return [dormitorios.includes(0) ? 'Estudio' : '', conNumero].filter(Boolean).join(', ');
}

export function TarjetaProyecto({ proyecto, prioridad }: { proyecto: ProyectoResumen; prioridad: boolean }) {
  const { slug, nombre, comuna, etiqueta, imagenUrl, precioDesdeUf, precioListaUf, dormitorios } = proyecto;
  return (
    <Link className="tarjeta" href={`/proyectos/${slug}`}>
      <div className="tarjeta__foto">
        <Foto src={imagenUrl} etiqueta={`Foto ${nombre}`} alt="" proporcion="4-3" sizes="(min-width: 1024px) 380px, (min-width: 760px) 50vw, 100vw" prioridad={prioridad} />
        {etiqueta && <p className="marca">{ETIQUETAS[etiqueta]}</p>}
      </div>
      <h2 className="tarjeta__nombre">{nombre}</h2>
      <p className="tarjeta__dato">{comuna}</p>
      <p className="tarjeta__dato">{textoDormitorios(dormitorios)}</p>
      <p className="tarjeta__dato">{textoEntrega(proyecto)}</p>
      <p className="tarjeta__precio">
        {precioDesdeUf === null ? 'Consulta el precio' : `Desde ${formatoUF(precioDesdeUf)}`}
        {precioListaUf !== null && <s><span className="solo-lector">Antes </span>{formatoUF(precioListaUf)}</s>}
      </p>
    </Link>
  );
}
