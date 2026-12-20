import type { Metadata } from 'next';
import { FormularioClave } from '@/componentes/admin/formularios-cuenta';
import { usuarioActual } from '@/lib/sesion';

export const metadata: Metadata = { title: 'Mi cuenta' };

export default async function Cuenta() {
  const { nombre, correo, rol, debeCambiarClave } = await usuarioActual();
  return (
    <>
      <div className="encabezado">
        <div>
          <h1>Mi cuenta</h1>
          <p className="encabezado__detalle">{nombre}, {rol.nombre.toLowerCase()}. {correo}</p>
        </div>
      </div>
      <div className="formulario" style={{ maxWidth: 420 }}>
        {debeCambiarClave && <p className="aviso aviso--alerta">Estás usando una clave temporal. Cámbiala para continuar.</p>}
        <FormularioClave obligatorio={debeCambiarClave} />
      </div>
    </>
  );
}
