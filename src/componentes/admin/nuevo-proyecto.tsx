'use client';

import { COMUNAS_POR_REGION } from '@/contrato';
import { useState, useTransition, type FormEvent } from 'react';
import { crearProyecto } from '@/lib/acciones/proyectos';
import { CampoSelector, CampoTexto } from './campo';
import { Dialogo } from './dialogo';

export function OpcionesComuna() {
  return (
    <>
      <option value="">Elige una comuna</option>
      {Object.entries(COMUNAS_POR_REGION).map(([region, comunas]) => (
        <optgroup key={region} label={region}>{comunas.map((comuna) => <option key={comuna}>{comuna}</option>)}</optgroup>
      ))}
    </>
  );
}

export function NuevoProyecto() {
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState('');
  const [comuna, setComuna] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState<string>();
  const [creando, iniciar] = useTransition();

  const crear = (evento: FormEvent) => {
    evento.preventDefault();
    iniciar(async () => {
      // Si resulta, la acción lleva directo al editor del proyecto.
      const resultado = await crearProyecto({ nombre, comuna });
      if (resultado.ok) return;
      setErrores(resultado.errores);
      setMensaje(Object.keys(resultado.errores).length > 0 ? undefined : resultado.mensaje);
    });
  };
  return (
    <>
      <button type="button" className="btn btn--principal" onClick={() => setAbierto(true)}>Nuevo proyecto</button>
      <Dialogo abierto={abierto} titulo="Nuevo proyecto" alCerrar={() => setAbierto(false)}>
        <form className="formulario" onSubmit={crear} noValidate>
          <p>Se crea como borrador. Nadie lo verá en el sitio hasta que lo publiques.</p>
          {mensaje && <p className="aviso aviso--error" role="alert">{mensaje}</p>}
          <CampoTexto etiqueta="Nombre" valor={nombre} alCambiar={setNombre} maximo={120} error={errores.nombre} />
          <CampoSelector etiqueta="Comuna" valor={comuna} alCambiar={setComuna} error={errores.comuna}><OpcionesComuna /></CampoSelector>
          <div className="acciones">
            <button type="button" className="btn" onClick={() => setAbierto(false)}>Cancelar</button>
            <button type="submit" className="btn btn--principal" disabled={creando} aria-busy={creando}>Crear borrador</button>
          </div>
        </form>
      </Dialogo>
    </>
  );
}
