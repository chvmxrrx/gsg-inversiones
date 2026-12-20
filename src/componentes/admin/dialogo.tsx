'use client';

import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from 'react';
import type { Resultado } from '@/lib/tipos';

interface PropsDialogo {
  abierto: boolean;
  titulo: string;
  alCerrar: () => void;
  /** No se cierra con Escape ni al hacer clic afuera. Para datos que se muestran una sola vez. */
  fijo?: boolean;
  children: ReactNode;
}

export function Dialogo({ abierto, titulo, alCerrar, fijo = false, children }: PropsDialogo) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    if (abierto) dialogo.current?.showModal();
    else dialogo.current?.close();
  }, [abierto]);
  return (
    <dialog
      ref={dialogo}
      className="dialogo"
      aria-labelledby={id}
      onCancel={(evento) => fijo && evento.preventDefault()}
      onClose={() => abierto && alCerrar()}
      onMouseDown={(evento) => !fijo && evento.target === evento.currentTarget && alCerrar()}
    >
      {abierto && <div className="dialogo__cuerpo"><h2 id={id}>{titulo}</h2>{children}</div>}
    </dialog>
  );
}

interface PropsConfirmar {
  children: ReactNode;
  className: string;
  titulo: string;
  texto: ReactNode;
  confirmar: string;
  peligro?: boolean;
  disabled?: boolean;
  alConfirmar: () => Promise<Resultado<unknown>>;
}

/** Botón que pide confirmación antes de una acción que no se deshace o que cambia lo que ve el público. */
export function BotonConfirmar({ children, className, titulo, texto, confirmar, peligro, disabled, alConfirmar }: PropsConfirmar) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string>();
  const [trabajando, iniciar] = useTransition();
  const ejecutar = () =>
    iniciar(async () => {
      const resultado = await alConfirmar();
      if (resultado.ok) setAbierto(false);
      else setError(resultado.mensaje);
    });
  return (
    <>
      <button type="button" className={className} disabled={disabled} onClick={() => { setError(undefined); setAbierto(true); }}>{children}</button>
      <Dialogo abierto={abierto} titulo={titulo} alCerrar={() => setAbierto(false)}>
        <div>{texto}</div>
        {error && <p className="aviso aviso--error" role="alert">{error}</p>}
        <div className="acciones">
          <button type="button" className="btn" onClick={() => setAbierto(false)}>Cancelar</button>
          <button type="button" className={peligro ? 'btn btn--peligro' : 'btn btn--principal'} disabled={trabajando} aria-busy={trabajando} onClick={ejecutar}>{confirmar}</button>
        </div>
      </Dialogo>
    </>
  );
}
