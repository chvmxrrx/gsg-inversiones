'use client';

import { formatoCLP, formatoNumero, leerMonto } from '@/contrato';
import { useRef, useState, type KeyboardEvent } from 'react';
import { CampoMonto } from './campo-monto';
import { useRenta } from './renta';

const RENTAS = [1_200_000, 1_600_000, 2_000_000, 2_500_000];
/** Parte de la renta que se sugiere destinar al dividendo. */
const PORCENTAJE_DIVIDENDO = 0.25;

export function Simulador() {
  const { setRenta } = useRenta();
  const opciones = useRef<(HTMLButtonElement | null)[]>([]);
  const [elegida, setElegida] = useState(1);
  const [otroMonto, setOtroMonto] = useState('');

  // El monto libre tiene prioridad; si está vacío, vale la última opción elegida.
  const renta = leerMonto(otroMonto) || (RENTAS[elegida] as number);
  const dividendo = formatoCLP(renta * PORCENTAJE_DIVIDENDO);

  const elegir = (indice: number) => {
    setElegida(indice);
    setOtroMonto('');
  };
  const alPresionar = (evento: KeyboardEvent, indice: number) => {
    const ultimo = RENTAS.length - 1;
    const siguiente = indice === ultimo ? 0 : indice + 1;
    const anterior = indice === 0 ? ultimo : indice - 1;
    const destinos: Record<string, number> = { ArrowRight: siguiente, ArrowDown: siguiente, ArrowLeft: anterior, ArrowUp: anterior, Home: 0, End: ultimo };
    const destino = destinos[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    elegir(destino);
    opciones.current[destino]?.focus();
  };

  return (
    <div className="simulador">
      <p className="campo__label" id="renta-etiqueta">Tu renta líquida</p>
      <div className="opciones" role="radiogroup" aria-labelledby="renta-etiqueta">
        {RENTAS.map((monto, indice) => (
          <button
            key={monto}
            ref={(boton) => { opciones.current[indice] = boton; }}
            className="opcion"
            type="button"
            role="radio"
            aria-checked={indice === elegida && !otroMonto}
            tabIndex={indice === elegida ? 0 : -1}
            onClick={() => elegir(indice)}
            onKeyDown={(evento) => alPresionar(evento, indice)}
          >
            {formatoCLP(monto)}
          </button>
        ))}
      </div>
      <div className="campo">
        <label className="campo__label" htmlFor="otro-monto">Otro monto <span className="campo__opcional">(opcional)</span></label>
        <CampoMonto className="campo__control" id="otro-monto" placeholder="Ej.: 1.800.000" value={otroMonto} alCambiar={setOtroMonto} />
      </div>
      <div className="resultado">
        <p>Dividendo mensual sugerido (hasta 25% de tu renta)</p>
        <output className={dividendo.length > 10 ? 'resultado__cifra resultado__cifra--larga' : 'resultado__cifra'} htmlFor="otro-monto">{dividendo}</output>
      </div>
      <p className="nota">Cálculo referencial. La aprobación final depende de la evaluación del banco.</p>
      <a className="boton boton--primario boton--ancho" href="#contacto" onClick={() => setRenta(formatoNumero(renta))}>Quiero mi evaluación</a>
    </div>
  );
}
