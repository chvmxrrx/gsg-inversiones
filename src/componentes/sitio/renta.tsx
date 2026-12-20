'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface Renta {
  renta: string;
  setRenta: (valor: string) => void;
}
const Contexto = createContext<Renta | null>(null);

/** Lleva la renta elegida en el simulador al formulario de contacto de la misma página. */
export function ProveedorRenta({ children }: { children: ReactNode }) {
  const [renta, setRenta] = useState('');
  const valor = useMemo(() => ({ renta, setRenta }), [renta]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useRenta(): Renta {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useRenta necesita estar dentro de ProveedorRenta.');
  return contexto;
}
