'use client';

import { formatoNumero, leerNumero } from '@/contrato';
import { useId, type ReactNode } from 'react';

interface PropsControl {
  id: string;
  className: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}
interface PropsCampo {
  etiqueta: string;
  ayuda?: ReactNode;
  error?: string;
  ancho?: boolean;
}

/** Etiqueta, control, ayuda y error, enlazados entre sí para lectores de pantalla. */
export function Campo({ etiqueta, ayuda, error, ancho, children }: PropsCampo & { children: (control: PropsControl) => ReactNode }) {
  const id = useId();
  const descripcion = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={ancho ? 'campo ancho' : 'campo'}>
      <label className="campo__etiqueta" htmlFor={id}>{etiqueta}</label>
      {children({ id, className: 'campo__control', 'aria-invalid': error ? true : undefined, 'aria-describedby': descripcion || undefined })}
      {ayuda && <p className="campo__ayuda" id={`${id}-ayuda`}>{ayuda}</p>}
      {error && <p className="campo__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

interface PropsTexto extends PropsCampo {
  valor: string;
  alCambiar: (valor: string) => void;
  tipo?: 'text' | 'email' | 'tel' | 'date';
  maximo?: number;
  ejemplo?: string;
  /** Sugerencias que aparecen al escribir. */
  lista?: readonly string[];
}

export function CampoTexto({ valor, alCambiar, tipo = 'text', maximo, ejemplo, lista, ...campo }: PropsTexto) {
  const idLista = useId();
  return (
    <Campo {...campo}>
      {(control) => (
        <>
          <input {...control} type={tipo} value={valor} maxLength={maximo} placeholder={ejemplo} autoComplete="off" list={lista && idLista} onChange={(e) => alCambiar(e.currentTarget.value)} />
          {lista && <datalist id={idLista}>{lista.map((opcion) => <option key={opcion} value={opcion} />)}</datalist>}
        </>
      )}
    </Campo>
  );
}

export function CampoArea({ valor, alCambiar, maximo, ...campo }: Omit<PropsTexto, 'tipo' | 'lista' | 'ejemplo'>) {
  return (
    <Campo {...campo}>
      {(control) => <textarea {...control} value={valor} maxLength={maximo} onChange={(e) => alCambiar(e.currentTarget.value)} />}
    </Campo>
  );
}

interface PropsNumero extends PropsCampo {
  valor: string;
  alCambiar: (valor: string) => void;
  unidad?: string;
  ejemplo?: string;
  /** Para años: se escriben sin punto de miles. */
  sinMiles?: boolean;
}

/** Acepta 2.390, 2390 o 45,5 y ordena el formato al salir del campo. */
export function CampoNumero({ valor, alCambiar, unidad, ejemplo, sinMiles, ...campo }: PropsNumero) {
  const ordenar = () => {
    const numero = leerNumero(valor);
    if (numero !== null && !Number.isNaN(numero)) alCambiar(sinMiles ? String(numero) : formatoNumero(numero));
  };
  return (
    <Campo {...campo}>
      {(control) => (
        <div className={unidad ? 'sufijo' : undefined}>
          <input {...control} type="text" inputMode="decimal" value={valor} placeholder={ejemplo} autoComplete="off" onChange={(e) => alCambiar(e.currentTarget.value)} onBlur={ordenar} />
          {unidad && <span aria-hidden="true">{unidad}</span>}
        </div>
      )}
    </Campo>
  );
}

interface PropsSelector extends PropsCampo {
  valor: string;
  alCambiar: (valor: string) => void;
  children: ReactNode;
}

export function CampoSelector({ valor, alCambiar, children, ...campo }: PropsSelector) {
  return (
    <Campo {...campo}>
      {(control) => <select {...control} value={valor} onChange={(e) => alCambiar(e.currentTarget.value)}>{children}</select>}
    </Campo>
  );
}

export function Casilla({ marcada, alCambiar, children }: { marcada: boolean; alCambiar: (marcada: boolean) => void; children: ReactNode }) {
  return (
    <label className="marcar">
      <input type="checkbox" checked={marcada} onChange={(e) => alCambiar(e.currentTarget.checked)} />
      <span>{children}</span>
    </label>
  );
}
