'use client';

import { formatoFechaHora, type Rol, type Usuario, type UsuarioConClave } from '@/contrato';
import { useState, useTransition, type FormEvent } from 'react';
import { crearUsuario, editarUsuario, entregarClave } from '@/lib/acciones/usuarios';
import { CampoSelector, CampoTexto } from './campo';
import { BotonConfirmar, Dialogo } from './dialogo';

interface Props {
  usuarios: Usuario[];
  roles: Rol[];
  idPropio: string;
}
type Edicion = { id: string | null; nombre: string; correo: string; rol: string };

export function GestionUsuarios({ usuarios, roles, idPropio }: Props) {
  const [edicion, setEdicion] = useState<Edicion | null>(null);
  const [entrega, setEntrega] = useState<UsuarioConClave | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState<string>();
  const [guardando, iniciar] = useTransition();

  const abrir = (datos: Edicion) => {
    setErrores({});
    setMensaje(undefined);
    setEdicion(datos);
  };
  const guardar = (evento: FormEvent) => {
    evento.preventDefault();
    if (!edicion) return;
    const { id, nombre, correo, rol } = edicion;
    iniciar(async () => {
      const resultado = id ? await editarUsuario(id, { nombre, ...(id !== idPropio && { rol }) }) : await crearUsuario({ nombre, correo, rol });
      if (!resultado.ok) {
        setErrores(resultado.errores);
        setMensaje(Object.keys(resultado.errores).length > 0 ? undefined : resultado.mensaje);
        return;
      }
      setEdicion(null);
      if ('claveTemporal' in resultado.datos) setEntrega(resultado.datos);
    });
  };

  return (
    <>
      <div className="encabezado">
        <div>
          <h1>Usuarios</h1>
          <p className="encabezado__detalle">Cuentas que pueden entrar al backoffice.</p>
        </div>
        <button type="button" className="btn btn--principal" onClick={() => abrir({ id: null, nombre: '', correo: '', rol: 'vendedor' })}>Nueva cuenta</button>
      </div>

      <div className="lista-marco"><table className="lista">
        <thead><tr><th scope="col">Nombre</th><th scope="col">Rol</th><th scope="col">Estado</th><th scope="col">Último ingreso</th><th scope="col"><span className="solo-lector">Acciones</span></th></tr></thead>
        <tbody>
          {usuarios.map((usuario) => {
            const esPropio = usuario.id === idPropio;
            return (
              <tr key={usuario.id}>
                <th scope="row">{usuario.nombre}{esPropio && ' (tú)'}<small>{usuario.correo}</small></th>
                <td data-columna="Rol">{usuario.rol.nombre}</td>
                <td data-columna="Estado">
                  <div>
                    <span className={`estado estado--${usuario.activo ? 'activo' : 'inactivo'}`}>{usuario.activo ? 'Activo' : 'Inactivo'}</span>
                    {usuario.activo && usuario.debeCambiarClave && <small>Aún usa la clave temporal</small>}
                  </div>
                </td>
                <td data-columna="Último ingreso">{usuario.ultimoIngresoEn ? formatoFechaHora(usuario.ultimoIngresoEn) : 'Nunca'}</td>
                <td>
                  <div className="acciones">
                    <button type="button" className="btn-texto" onClick={() => abrir({ id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol.id })}>Editar</button>
                    {!esPropio && usuario.activo && (
                      <BotonConfirmar
                        className="btn-texto"
                        titulo={`¿Entregar una clave nueva a ${usuario.nombre}?`}
                        texto="La clave actual dejará de servir y se cerrarán sus sesiones abiertas."
                        confirmar="Generar clave"
                        alConfirmar={async () => {
                          const resultado = await entregarClave(usuario.id);
                          if (resultado.ok) setEntrega(resultado.datos);
                          return resultado;
                        }}
                      >
                        Nueva clave
                      </BotonConfirmar>
                    )}
                    {!esPropio && (
                      <BotonConfirmar
                        className={usuario.activo ? 'btn-texto btn-texto--peligro' : 'btn-texto'}
                        titulo={usuario.activo ? `¿Desactivar a ${usuario.nombre}?` : `¿Reactivar a ${usuario.nombre}?`}
                        texto={usuario.activo ? 'Perderá el acceso de inmediato. Lo que cargó se conserva y puedes reactivar la cuenta cuando quieras.' : 'Volverá a entrar con la clave que tenía.'}
                        confirmar={usuario.activo ? 'Desactivar' : 'Reactivar'}
                        peligro={usuario.activo}
                        alConfirmar={() => editarUsuario(usuario.id, { activo: !usuario.activo })}
                      >
                        {usuario.activo ? 'Desactivar' : 'Reactivar'}
                      </BotonConfirmar>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table></div>

      <Dialogo abierto={edicion !== null} titulo={edicion?.id ? 'Editar cuenta' : 'Nueva cuenta'} alCerrar={() => setEdicion(null)}>
        {edicion && (
          <form className="formulario" onSubmit={guardar} noValidate>
            {mensaje && <p className="aviso aviso--error" role="alert">{mensaje}</p>}
            <CampoTexto etiqueta="Nombre" valor={edicion.nombre} alCambiar={(nombre) => setEdicion({ ...edicion, nombre })} maximo={80} error={errores.nombre} />
            {edicion.id === null && <CampoTexto etiqueta="Correo" tipo="email" valor={edicion.correo} alCambiar={(correo) => setEdicion({ ...edicion, correo })} maximo={160} error={errores.correo} />}
            {edicion.id !== idPropio && (
              <CampoSelector etiqueta="Rol" valor={edicion.rol} alCambiar={(rol) => setEdicion({ ...edicion, rol })} error={errores.rol} ayuda={roles.find(({ id }) => id === edicion.rol)?.descripcion}>
                {roles.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>)}
              </CampoSelector>
            )}
            <div className="acciones">
              <button type="button" className="btn" onClick={() => setEdicion(null)}>Cancelar</button>
              <button type="submit" className="btn btn--principal" disabled={guardando} aria-busy={guardando}>{edicion.id ? 'Guardar' : 'Crear cuenta'}</button>
            </div>
          </form>
        )}
      </Dialogo>

      <Dialogo abierto={entrega !== null} titulo="Clave temporal" alCerrar={() => setEntrega(null)} fijo>
        {entrega && (
          <>
            <p>Entrégasela a {entrega.usuario.nombre} junto con su correo, <strong>{entrega.usuario.correo}</strong>. Deberá cambiarla al entrar.</p>
            <ClaveCopiable clave={entrega.claveTemporal} />
            <p className="campo__ayuda">No se volverá a mostrar. Si se pierde, genera otra.</p>
            <div className="acciones"><button type="button" className="btn btn--principal" onClick={() => setEntrega(null)}>Ya la guardé</button></div>
          </>
        )}
      </Dialogo>
    </>
  );
}

function ClaveCopiable({ clave }: { clave: string }) {
  const [copiada, setCopiada] = useState(false);
  return (
    <div className="clave">
      <code>{clave}</code>
      <button type="button" className="btn" onClick={() => navigator.clipboard.writeText(clave).then(() => setCopiada(true), () => setCopiada(false))}>
        <span role="status">{copiada ? 'Copiada' : 'Copiar'}</span>
      </button>
    </div>
  );
}
