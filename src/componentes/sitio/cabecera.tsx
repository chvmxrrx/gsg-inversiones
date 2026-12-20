'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './logo';

const ENLACES = [
  { texto: 'Proyectos', destino: '/proyectos' },
  { texto: 'Simulador', destino: '/#simulador' },
  { texto: 'Cómo trabajamos', destino: '/#proceso' },
  { texto: 'Aprende', destino: '/#aprende' },
];

export function Cabecera() {
  const cabecera = useRef<HTMLElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [desplazada, setDesplazada] = useState(false);

  useEffect(() => {
    const actualizar = () => setDesplazada(window.scrollY > 8);
    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
    return () => window.removeEventListener('scroll', actualizar);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const alHacerClic = (evento: MouseEvent) => {
      if (!cabecera.current?.contains(evento.target as Node)) setAbierto(false);
    };
    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape') return;
      setAbierto(false);
      boton.current?.focus();
    };
    document.addEventListener('click', alHacerClic);
    document.addEventListener('keydown', alPresionar);
    return () => {
      document.removeEventListener('click', alHacerClic);
      document.removeEventListener('keydown', alPresionar);
    };
  }, [abierto]);

  const cerrar = () => setAbierto(false);
  return (
    <header
      ref={cabecera}
      className={abierto || desplazada ? 'header header--solido' : 'header'}
      onBlur={(evento) => {
        // Cierra el menú si el foco del teclado sale de la cabecera.
        if (evento.relatedTarget && !evento.currentTarget.contains(evento.relatedTarget)) cerrar();
      }}
    >
      <div className="container header__fila">
        <Logo />
        <button ref={boton} className="menu-boton" type="button" aria-expanded={abierto} aria-controls="menu" aria-label="Menú" onClick={() => setAbierto(!abierto)}>
          <svg className="menu-boton__abrir" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
          <svg className="menu-boton__cerrar" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
        <nav className={abierto ? 'menu menu--abierto' : 'menu'} id="menu" aria-label="Principal">
          <ul className="menu__lista">
            {ENLACES.map(({ texto, destino }) => (
              <li key={destino}><Link href={destino} onClick={cerrar}>{texto}</Link></li>
            ))}
          </ul>
          <Link className="boton boton--primario" href="/#contacto" onClick={cerrar}>Agenda asesoría</Link>
        </nav>
      </div>
    </header>
  );
}
