'use client';

import { useActionState } from 'react';
import { cambiarClave, ingresar, type EstadoFormulario } from '@/lib/acciones/sesion';
import { Campo } from './campo';

const INICIAL: EstadoFormulario & { listo?: boolean } = {};

export function FormularioIngreso({ aviso }: { aviso?: string }) {
  const [estado, enviar, enviando] = useActionState(ingresar, INICIAL);
  return (
    <form className="formulario" action={enviar} noValidate>
      {estado.mensaje ? <p className="aviso aviso--error" role="alert">{estado.mensaje}</p> : aviso && <p className="aviso aviso--alerta" role="status">{aviso}</p>}
      <Campo etiqueta="Correo" error={estado.errores?.correo}>
        {(control) => <input {...control} name="correo" type="email" autoComplete="username" required defaultValue={estado.valores?.correo} autoFocus />}
      </Campo>
      <Campo etiqueta="Clave" error={estado.errores?.clave}>
        {(control) => <input {...control} name="clave" type="password" autoComplete="current-password" required />}
      </Campo>
      <button className="btn btn--principal" type="submit" disabled={enviando} aria-busy={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  );
}

export function FormularioClave({ obligatorio }: { obligatorio: boolean }) {
  const [estado, enviar, enviando] = useActionState(cambiarClave, INICIAL);
  return (
    <form className="formulario" action={enviar} noValidate>
      {estado.listo && <p className="aviso aviso--ok" role="status">Tu clave quedó cambiada. Las sesiones abiertas en otros equipos se cerraron.</p>}
      {estado.mensaje && <p className="aviso aviso--error" role="alert">{estado.mensaje}</p>}
      <Campo etiqueta={obligatorio ? 'Clave temporal' : 'Clave actual'} error={estado.errores?.actual}>
        {(control) => <input {...control} name="actual" type="password" autoComplete="current-password" required />}
      </Campo>
      <Campo etiqueta="Clave nueva" ayuda="Al menos 10 caracteres, con letras y números." error={estado.errores?.nueva}>
        {(control) => <input {...control} name="nueva" type="password" autoComplete="new-password" required />}
      </Campo>
      <Campo etiqueta="Repite la clave nueva" error={estado.errores?.repetida}>
        {(control) => <input {...control} name="repetida" type="password" autoComplete="new-password" required />}
      </Campo>
      <button className="btn btn--principal" type="submit" disabled={enviando} aria-busy={enviando}>{enviando ? 'Cambiando…' : 'Cambiar clave'}</button>
    </form>
  );
}
