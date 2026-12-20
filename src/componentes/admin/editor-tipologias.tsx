'use client';

import { ORIENTACIONES, nombreDormitorios, nombreTipologia } from '@/contrato';
import { useState, type ReactNode } from 'react';
import { formatosDe, subirArchivo } from '@/lib/subir';
import { CampoNumero, CampoSelector, CampoTexto } from './campo';
import type { TipologiaFormulario } from './formulario-proyecto';

interface Props {
  proyectoId: string;
  lista: TipologiaFormulario[];
  errores: Record<string, string>;
  alCambiar: (cambio: (lista: TipologiaFormulario[]) => TipologiaFormulario[]) => void;
}

const nueva = (): TipologiaFormulario => ({
  clave: crypto.randomUUID(), id: null, dormitorios: '1', banos: '1', superficieUtil: '', superficieTerraza: '', orientacion: '',
  precioDesdeUf: '', precioListaUf: '', unidadesDisponibles: '', planoRuta: null, planoUrl: null,
});

export function EditorTipologias({ proyectoId, lista, errores, alCambiar }: Props) {
  const mover = (indice: number, salto: number) =>
    alCambiar((actual) => {
      const copia = [...actual];
      const [tipologia] = copia.splice(indice, 1);
      if (tipologia) copia.splice(indice + salto, 0, tipologia);
      return copia;
    });
  // La copia no lleva el plano: cada archivo pertenece a una sola tipología.
  const duplicar = (indice: number) =>
    alCambiar((actual) => {
      const original = actual[indice];
      if (!original) return actual;
      const copia = { ...original, clave: crypto.randomUUID(), id: null, planoRuta: null, planoUrl: null };
      return [...actual.slice(0, indice + 1), copia, ...actual.slice(indice + 1)];
    });

  return (
    <div className="tipologias ancho">
      {lista.map((tipologia, indice) => (
        <Tipologia
          key={tipologia.clave}
          proyectoId={proyectoId}
          tipologia={tipologia}
          error={(campo) => errores[`tipologias.${indice}.${campo}`]}
          alCambiar={(cambios) => alCambiar((actual) => actual.map((t) => (t.clave === tipologia.clave ? { ...t, ...cambios } : t)))}
          acciones={
            <>
              <button type="button" className="mover" disabled={indice === 0} onClick={() => mover(indice, -1)} aria-label="Subir tipología">↑</button>
              <button type="button" className="mover" disabled={indice === lista.length - 1} onClick={() => mover(indice, 1)} aria-label="Bajar tipología">↓</button>
              <button type="button" className="btn-texto" onClick={() => duplicar(indice)}>Duplicar</button>
              <button type="button" className="btn-texto btn-texto--peligro" onClick={() => alCambiar((actual) => actual.filter((t) => t.clave !== tipologia.clave))}>Quitar</button>
            </>
          }
        />
      ))}
      <div><button type="button" className="btn" onClick={() => alCambiar((actual) => [...actual, nueva()])}>Agregar tipología</button></div>
    </div>
  );
}

interface PropsTipologia {
  proyectoId: string;
  tipologia: TipologiaFormulario;
  error: (campo: string) => string | undefined;
  alCambiar: (cambios: Partial<TipologiaFormulario>) => void;
  acciones: ReactNode;
}

function Tipologia({ proyectoId, tipologia: t, error, alCambiar, acciones }: PropsTipologia) {
  const [subiendo, setSubiendo] = useState(false);
  const [falla, setFalla] = useState<string>();
  const nombre = nombreTipologia({ dormitorios: Number(t.dormitorios), banos: Number(t.banos) });

  const subirPlano = async (archivo: File | undefined) => {
    if (!archivo) return;
    setSubiendo(true);
    setFalla(undefined);
    const resultado = await subirArchivo(proyectoId, 'plano', archivo);
    setSubiendo(false);
    if (resultado.ok) alCambiar({ planoRuta: resultado.datos.ruta, planoUrl: URL.createObjectURL(archivo) });
    else setFalla(resultado.mensaje);
  };

  return (
    <div className="tipologia" role="group" aria-label={`Tipología ${nombre}`}>
      <div className="tipologia__cabecera"><h3>{nombre}</h3><div className="acciones">{acciones}</div></div>
      <div className="tipologia__campos">
        <CampoSelector etiqueta="Dormitorios" valor={t.dormitorios} alCambiar={(dormitorios) => alCambiar({ dormitorios })} error={error('dormitorios')}>
          {[0, 1, 2, 3, 4, 5, 6].map((d) => <option key={d} value={d}>{d === 0 ? nombreDormitorios(0) : d}</option>)}
        </CampoSelector>
        <CampoSelector etiqueta="Baños" valor={t.banos} alCambiar={(banos) => alCambiar({ banos })} error={error('banos')}>
          {[1, 2, 3, 4, 5, 6].map((b) => <option key={b} value={b}>{b}</option>)}
        </CampoSelector>
        <CampoNumero etiqueta="Superficie útil" unidad="m²" valor={t.superficieUtil} alCambiar={(superficieUtil) => alCambiar({ superficieUtil })} error={error('superficieUtil')} />
        <CampoNumero etiqueta="Terraza" unidad="m²" valor={t.superficieTerraza} alCambiar={(superficieTerraza) => alCambiar({ superficieTerraza })} error={error('superficieTerraza')} />
        <CampoNumero etiqueta="Precio desde" unidad="UF" valor={t.precioDesdeUf} alCambiar={(precioDesdeUf) => alCambiar({ precioDesdeUf })} error={error('precioDesdeUf')} />
        <CampoNumero etiqueta="Precio anterior" unidad="UF" valor={t.precioListaUf} alCambiar={(precioListaUf) => alCambiar({ precioListaUf })} error={error('precioListaUf')} />
        <CampoNumero etiqueta="Disponibles" valor={t.unidadesDisponibles} alCambiar={(unidadesDisponibles) => alCambiar({ unidadesDisponibles })} error={error('unidadesDisponibles')} />
        <CampoTexto etiqueta="Orientación" lista={ORIENTACIONES} valor={t.orientacion} alCambiar={(orientacion) => alCambiar({ orientacion })} maximo={60} error={error('orientacion')} />
      </div>
      <div className="tipologia__plano">
        {t.planoUrl && <a className="btn-texto" href={t.planoUrl} target="_blank" rel="noopener noreferrer">Ver plano</a>}
        <span className="btn-texto subir">
          {subiendo ? 'Subiendo plano…' : t.planoUrl ? 'Cambiar plano' : 'Agregar plano'}
          <input
            type="file"
            accept={formatosDe('plano')}
            disabled={subiendo}
            aria-label={`Plano de ${nombre}`}
            onChange={(evento) => {
              void subirPlano(evento.currentTarget.files?.[0]);
              evento.currentTarget.value = '';
            }}
          />
        </span>
        {t.planoUrl && <button type="button" className="btn-texto btn-texto--peligro" onClick={() => alCambiar({ planoRuta: null, planoUrl: null })}>Quitar plano</button>}
        {falla && <p className="campo__error" role="alert">{falla}</p>}
      </div>
    </div>
  );
}
