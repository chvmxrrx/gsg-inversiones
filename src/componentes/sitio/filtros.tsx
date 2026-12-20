'use client';

import { formatoUF, nombreDormitorios, type FiltrosPublicos, type OpcionesFiltro } from '@/contrato';
import { useRouter } from 'next/navigation';
import { useTransition, type ReactNode } from 'react';

const PRECIOS = [2500, 3000, 3500, 4000, 5000, 7000, 10_000];

/** Los resultados se actualizan al elegir. Sin JavaScript, el formulario funciona con su botón. */
export function Filtros({ filtros, opciones }: { filtros: FiltrosPublicos; opciones: OpcionesFiltro }) {
  const router = useRouter();
  const [cargando, iniciar] = useTransition();

  const aplicar = (formulario: HTMLFormElement) => {
    const consulta = new URLSearchParams();
    for (const [nombre, valor] of new FormData(formulario)) {
      if (valor && valor !== 'destacados') consulta.set(nombre, String(valor));
    }
    iniciar(() => router.push(`/proyectos?${consulta}`, { scroll: false }));
  };

  return (
    <form className="filtros" action="/proyectos" aria-label="Filtrar proyectos" aria-busy={cargando} onChange={(evento) => aplicar(evento.currentTarget)}>
      <Filtro nombre="comuna" titulo="Comuna" valor={filtros.comuna} todos="Todas">
        {opciones.comunas.map((comuna) => <option key={comuna}>{comuna}</option>)}
      </Filtro>
      <Filtro nombre="dormitorios" titulo="Dormitorios" valor={filtros.dormitorios} todos="Todos">
        {opciones.dormitorios.map((d) => <option key={d} value={d}>{nombreDormitorios(d)}</option>)}
      </Filtro>
      <Filtro nombre="precioHasta" titulo="Precio hasta" valor={filtros.precioHasta} todos="Sin límite">
        {PRECIOS.map((precio) => <option key={precio} value={precio}>{formatoUF(precio)}</option>)}
      </Filtro>
      <Filtro nombre="entrega" titulo="Entrega" valor={filtros.entrega} todos="Todas">
        {opciones.hayEntregaInmediata && <option value="inmediata">Inmediata</option>}
        {opciones.entregas.map((anio) => <option key={anio} value={anio}>{anio}</option>)}
      </Filtro>
      <Filtro nombre="orden" titulo="Ordenar por" valor={filtros.orden}>
        <option value="destacados">Destacados</option>
        <option value="menor-precio">Menor precio</option>
        <option value="mayor-precio">Mayor precio</option>
        <option value="entrega">Entrega más próxima</option>
      </Filtro>
      <noscript><button className="boton boton--primario" type="submit">Filtrar</button></noscript>
    </form>
  );
}

interface PropsFiltro {
  nombre: string;
  titulo: string;
  valor?: string | number;
  todos?: string;
  children: ReactNode;
}

function Filtro({ nombre, titulo, valor, todos, children }: PropsFiltro) {
  return (
    <div className="campo">
      <label className="campo__label" htmlFor={`filtro-${nombre}`}>{titulo}</label>
      <select className="campo__control" id={`filtro-${nombre}`} name={nombre} defaultValue={valor ?? ''}>
        {todos && <option value="">{todos}</option>}
        {children}
      </select>
    </div>
  );
}
