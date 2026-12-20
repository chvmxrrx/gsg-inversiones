'use client';

import { COMUNAS_POR_REGION } from '@/contrato';
import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import { enviarContacto, type EstadoContacto } from '@/lib/contacto';
import { CampoMonto } from './campo-monto';
import { leerOrigen } from './origen';
import { useRenta } from './renta';

interface Props {
  /** Comunas con proyectos publicados. Si no hay, se ofrecen todas las de la Región Metropolitana. */
  comunas: string[];
  proyecto?: { slug: string; nombre: string; comuna: string };
}

const INICIAL: EstadoContacto = { tipo: 'inicial' };

export function FormularioContacto({ comunas, proyecto }: Props) {
  const { renta, setRenta } = useRenta();
  const [estado, enviar, enviando] = useActionState(enviarContacto, INICIAL);
  const [comuna, setComuna] = useState(proyecto?.comuna ?? '');
  const formulario = useRef<HTMLFormElement>(null);
  const origen = useRef<HTMLFieldSetElement>(null);

  const errores = estado.tipo === 'error' ? estado.errores : {};
  const valores = estado.tipo === 'error' ? estado.valores : {};

  useEffect(() => {
    if (estado.tipo === 'error') formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [estado]);

  const completarOrigen = () => {
    const datos = leerOrigen();
    const poner = (nombre: string, valor: string) => {
      const campo = origen.current?.elements.namedItem(nombre);
      if (campo instanceof HTMLInputElement) campo.value = valor;
    };
    poner('utm', datos?.utm ? JSON.stringify(datos.utm) : '');
    poner('pagina', datos?.pagina ?? window.location.pathname);
    poner('referente', datos?.referente ?? '');
  };

  if (estado.tipo === 'enviado') {
    return (
      <div className="confirmacion" role="status">
        <h3 className="confirmacion__titulo">Recibimos tus datos</h3>
        <p>Te contactaremos para revisar tus alternativas. Si prefieres avanzar ahora, escríbenos: el mensaje ya va con tus datos.</p>
        <a className="boton boton--primario" href={estado.whatsapp} target="_blank" rel="noopener noreferrer">Continuar por WhatsApp</a>
      </div>
    );
  }

  const opciones = comunas.length > 0 ? comunas : COMUNAS_POR_REGION.Metropolitana;
  const error = (campo: string) => ({ 'aria-invalid': errores[campo] ? true : undefined, 'aria-describedby': `${campo}-error` });
  return (
    <form ref={formulario} className="formulario" action={enviar} onSubmit={completarOrigen} noValidate>
      <div className="campo">
        <label className="campo__label" htmlFor="nombre">Nombre</label>
        <input className="campo__control" id="nombre" name="nombre" type="text" autoComplete="name" maxLength={80} required defaultValue={valores.nombre} {...error('nombre')} />
        <MensajeError id="nombre-error" mensaje={errores.nombre} />
      </div>
      <div className="campo">
        <label className="campo__label" htmlFor="telefono">Teléfono</label>
        <input className="campo__control" id="telefono" name="telefono" type="tel" autoComplete="tel" maxLength={20} placeholder="+56 9 1234 5678" required defaultValue={valores.telefono} {...error('telefono')} />
        <MensajeError id="telefono-error" mensaje={errores.telefono} />
      </div>
      <div className="campo">
        <label className="campo__label" htmlFor="renta">Renta líquida</label>
        <CampoMonto className="campo__control" id="renta" name="renta" placeholder="Ej.: 1.600.000" required value={renta} alCambiar={setRenta} {...error('rentaLiquida')} />
        <MensajeError id="rentaLiquida-error" mensaje={errores.rentaLiquida} />
      </div>
      <div className="campo">
        <label className="campo__label" htmlFor="comuna">Comuna de interés</label>
        <select className="campo__control" id="comuna" name="comuna" required value={comuna} onChange={(evento) => setComuna(evento.currentTarget.value)} {...error('comuna')}>
          <option value="">Elige una comuna</option>
          {opciones.map((nombre) => <option key={nombre}>{nombre}</option>)}
          <option>Otra comuna</option>
        </select>
        <MensajeError id="comuna-error" mensaje={errores.comuna} />
      </div>
      <div className="formulario__completo">
        <label className="consentimiento">
          <input type="checkbox" name="consentimiento" value="si" required defaultChecked={valores.consentimiento === 'si'} {...error('consentimiento')} />
          <span>Autorizo a GSG Inversiones a usar estos datos para contactarme, según su <Link href="/privacidad">política de privacidad</Link>.</span>
        </label>
        <MensajeError id="consentimiento-error" mensaje={errores.consentimiento} />
      </div>
      <fieldset ref={origen} hidden>
        <input type="hidden" name="utm" />
        <input type="hidden" name="pagina" />
        <input type="hidden" name="referente" />
        <input type="hidden" name="proyecto" value={proyecto?.slug ?? ''} />
        <input type="hidden" name="nombre_proyecto" value={proyecto?.nombre ?? ''} />
        <label>No completes este campo<input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" /></label>
      </fieldset>
      <button className="boton boton--primario formulario__completo" type="submit" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar'}</button>
      <p className="formulario__estado formulario__completo" role="status">{estado.tipo === 'error' ? estado.mensaje : ''}</p>
    </form>
  );
}

function MensajeError({ id, mensaje }: { id: string; mensaje?: string }) {
  return <p className="campo__error" id={id} hidden={!mensaje}>{mensaje}</p>;
}
