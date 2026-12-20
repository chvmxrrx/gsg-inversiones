'use client';

import { formatoNumero, leerMonto } from '@/contrato';
import { useLayoutEffect, useRef, type ComponentProps } from 'react';

type Props = Omit<ComponentProps<'input'>, 'onChange' | 'value' | 'type'> & { value: string; alCambiar: (valor: string) => void };

/** Monto en pesos que agrega los puntos de miles al escribir, sin mover el cursor de su lugar. */
export function CampoMonto({ value, alCambiar, ...resto }: Props) {
  const campo = useRef<HTMLInputElement>(null);
  const digitosDespues = useRef<number | null>(null);

  useLayoutEffect(() => {
    const input = campo.current;
    if (!input || digitosDespues.current === null) return;
    let posicion = input.value.length;
    for (let pendientes = digitosDespues.current; pendientes > 0 && posicion > 0; posicion--) {
      if (/\d/.test(input.value[posicion - 1] ?? '')) pendientes--;
    }
    // Antes del punto y no después, para que Retroceso borre un dígito.
    if (input.value[posicion - 1] === '.') posicion--;
    input.setSelectionRange(posicion, posicion);
    digitosDespues.current = null;
  }, [value]);

  return (
    <input
      {...resto}
      ref={campo}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onChange={({ currentTarget }) => {
        digitosDespues.current = currentTarget.value.slice(currentTarget.selectionStart ?? 0).replace(/\D/g, '').length;
        const monto = leerMonto(currentTarget.value);
        alCambiar(monto ? formatoNumero(monto) : '');
      }}
    />
  );
}
