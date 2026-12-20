'use client';

import { EQUIPAMIENTO, ESTADOS_PROYECTO, ETIQUETAS, faltantesParaPublicar, formatoFecha, formatoFechaHora, type Etiqueta, type Permiso, type ProyectoCompleto } from '@/contrato';
import { useEffect, useMemo, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { cambiarEstado, eliminarProyecto, guardarProyecto } from '@/lib/acciones/proyectos';
import { CampoArea, CampoNumero, CampoSelector, CampoTexto, Casilla } from './campo';
import { BotonConfirmar } from './dialogo';
import { EditorDocumentos, EditorFotos } from './editor-archivos';
import { EditorTipologias } from './editor-tipologias';
import { aDatos, aFormulario, type FormularioProyecto } from './formulario-proyecto';
import { OpcionesComuna } from './nuevo-proyecto';

interface Props {
  inicial: ProyectoCompleto;
  inmobiliarias: string[];
  permisos: Permiso[];
}

export function EditorProyecto({ inicial, inmobiliarias, permisos }: Props) {
  /** Última versión que confirmó el servidor. */
  const [proyecto, setProyecto] = useState(inicial);
  const [form, setForm] = useState(() => aFormulario(inicial));
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string }>();
  const [trabajando, iniciar] = useTransition();
  const formulario = useRef<HTMLFormElement>(null);

  const guardado = useMemo(() => JSON.stringify(aFormulario(proyecto)), [proyecto]);
  const hayCambios = JSON.stringify(form) !== guardado;
  const faltantes = faltantesParaPublicar(aDatos(form, proyecto.version).datos);
  const estaPublicado = proyecto.estado === 'publicado';
  const puedeEditar = permisos.includes('proyectos:editar');
  const puedePublicar = permisos.includes('proyectos:publicar');

  useAvisoAlSalir(hayCambios);
  useEffect(() => {
    if (Object.keys(errores).length > 0) formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errores]);

  const poner = <K extends keyof FormularioProyecto>(campo: K) => (valor: FormularioProyecto[K]) => setForm((f) => ({ ...f, [campo]: valor }));
  const ponerInterno = (campo: keyof FormularioProyecto['interno']) => (valor: string) => setForm((f) => ({ ...f, interno: { ...f.interno, [campo]: valor } }));

  const mostrarErrores = (nuevos: Record<string, string>, texto = 'Revisa los datos marcados.'): false => {
    setErrores(nuevos);
    setMensaje({ tipo: 'error', texto });
    return false;
  };
  const aplicar = (nuevo: ProyectoCompleto, texto: string): true => {
    setProyecto(nuevo);
    setForm(aFormulario(nuevo));
    setErrores({});
    setMensaje({ tipo: 'ok', texto });
    return true;
  };
  const guardar = async (): Promise<boolean> => {
    const { datos, errores: ilegibles } = aDatos(form, proyecto.version);
    if (Object.keys(ilegibles).length > 0) return mostrarErrores(ilegibles);
    const resultado = await guardarProyecto(proyecto.id, datos);
    if (!resultado.ok) return mostrarErrores(resultado.errores, resultado.mensaje);
    return aplicar(resultado.datos, 'Cambios guardados.');
  };
  const alGuardar = (evento: FormEvent) => {
    evento.preventDefault();
    iniciar(async () => {
      await guardar();
    });
  };
  const publicar = () =>
    iniciar(async () => {
      if (hayCambios && !(await guardar())) return;
      const resultado = await cambiarEstado(proyecto.id, 'publicado');
      if (resultado.ok) aplicar(resultado.datos, 'Publicado. Ya se ve en el sitio.');
      else mostrarErrores({}, resultado.mensaje);
    });
  const archivar = async () => {
    const resultado = await cambiarEstado(proyecto.id, 'archivado');
    if (resultado.ok) aplicar(resultado.datos, 'Archivado. Ya no se ve en el sitio.');
    return resultado;
  };

  return (
    <form ref={formulario} className="editor" onSubmit={alGuardar} noValidate>
      <div className="encabezado">
        <div>
          <h1>{proyecto.nombre}</h1>
          <p className="encabezado__detalle">
            <span className={`estado estado--${proyecto.estado}`}>{ESTADOS_PROYECTO[proyecto.estado]}</span>{' '}
            Editado el {formatoFechaHora(proyecto.actualizadoEn)}{proyecto.actualizadoPor && ` por ${proyecto.actualizadoPor}`}
          </p>
        </div>
        {estaPublicado && <a className="btn" href={`/proyectos/${proyecto.slug}`} target="_blank" rel="noopener">Ver en el sitio</a>}
      </div>
      {proyecto.preciosVencidos && proyecto.interno.preciosVigentesHasta && (
        <p className="aviso aviso--alerta">Los precios vencieron el {formatoFecha(proyecto.interno.preciosVigentesHasta)}. Actualízalos y cambia su vigencia en Datos internos.</p>
      )}
      {!estaPublicado && faltantes.length > 0 && (
        <div className="aviso aviso--alerta">Para publicar falta:<ul>{faltantes.map((falta) => <li key={falta}>{falta}</li>)}</ul></div>
      )}

      <fieldset disabled={!puedeEditar}>
        <Seccion titulo="Identificación">
          <CampoTexto ancho etiqueta="Nombre del proyecto" valor={form.nombre} alCambiar={poner('nombre')} maximo={120} error={errores.nombre} />
          <CampoSelector etiqueta="Comuna" valor={form.comuna} alCambiar={poner('comuna')} error={errores.comuna}><OpcionesComuna /></CampoSelector>
          <CampoSelector etiqueta="Etiqueta sobre la foto" valor={form.etiqueta} alCambiar={(valor) => poner('etiqueta')(valor as Etiqueta | '')} error={errores.etiqueta}>
            <option value="">Sin etiqueta</option>
            {Object.entries(ETIQUETAS).map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
          </CampoSelector>
          <div className="ancho"><Casilla marcada={form.destacado} alCambiar={poner('destacado')}>Destacar: aparece primero en el listado y su comuna, en la portada</Casilla></div>
          <CampoArea ancho etiqueta="Descripción" valor={form.descripcion} alCambiar={poner('descripcion')} maximo={4000} error={errores.descripcion} />
        </Seccion>

        <Seccion titulo="Ubicación">
          <CampoTexto ancho etiqueta="Dirección" valor={form.direccion} alCambiar={poner('direccion')} maximo={160} ejemplo="Calle y número" error={errores.direccion} ayuda="Se usa para mostrar el mapa." />
          <CampoArea ancho etiqueta="Lugares cercanos" valor={form.cercanias} alCambiar={poner('cercanias')} error={primerError(errores, 'cercanias')} ayuda="Uno por línea. Por ejemplo: Metro a 300 m." />
        </Seccion>

        <Seccion titulo="Entrega">
          <fieldset className="grupo ancho">
            <legend>Plazo</legend>
            <div className="opciones-linea">
              <label className="marcar"><input type="radio" name="entrega" checked={form.entregaInmediata} onChange={() => poner('entregaInmediata')(true)} />Inmediata</label>
              <label className="marcar"><input type="radio" name="entrega" checked={!form.entregaInmediata} onChange={() => poner('entregaInmediata')(false)} />En una fecha estimada</label>
            </div>
          </fieldset>
          {!form.entregaInmediata && (
            <>
              <CampoNumero etiqueta="Año" sinMiles ejemplo="2029" valor={form.entregaAnio} alCambiar={poner('entregaAnio')} error={errores.entregaAnio} />
              <CampoSelector etiqueta="Semestre" valor={form.entregaSemestre} alCambiar={poner('entregaSemestre')} error={errores.entregaSemestre}>
                <option value="">Sin definir</option>
                <option value="1">Primero</option>
                <option value="2">Segundo</option>
              </CampoSelector>
              <CampoNumero etiqueta="Avance de obra" unidad="%" valor={form.avanceObra} alCambiar={poner('avanceObra')} error={errores.avanceObra} />
            </>
          )}
        </Seccion>

        <Seccion titulo="Tipologías y precios" ayuda={proyecto.preciosActualizadosEn ? <>Precios actualizados el <span className="fecha">{formatoFecha(proyecto.preciosActualizadosEn)}</span>. La fecha se muestra en el sitio.</> : 'El sitio muestra el precio más bajo como "Desde".'}>
          <EditorTipologias proyectoId={proyecto.id} lista={form.tipologias} errores={errores} alCambiar={(cambio) => setForm((f) => ({ ...f, tipologias: cambio(f.tipologias) }))} />
        </Seccion>

        <Seccion titulo="Condiciones comerciales" ayuda="Deja en blanco lo que el proyecto no ofrezca: no aparecerá en el sitio.">
          <CampoNumero etiqueta="Pie" unidad="%" valor={form.piePorcentaje} alCambiar={poner('piePorcentaje')} error={errores.piePorcentaje} />
          <CampoNumero etiqueta="Cuotas del pie" valor={form.pieCuotas} alCambiar={poner('pieCuotas')} error={errores.pieCuotas} />
          <CampoNumero etiqueta="Aporte de la inmobiliaria" unidad="%" valor={form.aportePorcentaje} alCambiar={poner('aportePorcentaje')} error={errores.aportePorcentaje} />
          <CampoNumero etiqueta="Descuento" unidad="%" valor={form.descuentoPorcentaje} alCambiar={poner('descuentoPorcentaje')} error={errores.descuentoPorcentaje} />
          <CampoNumero etiqueta="Reserva" unidad="$" valor={form.reservaClp} alCambiar={poner('reservaClp')} error={errores.reservaClp} />
          <CampoNumero etiqueta="Arriendo garantizado" unidad="meses" valor={form.arriendoGarantizadoMeses} alCambiar={poner('arriendoGarantizadoMeses')} error={errores.arriendoGarantizadoMeses} />
          {form.arriendoGarantizadoMeses.trim() !== '' && (
            <CampoArea ancho etiqueta="Condiciones del arriendo garantizado" valor={form.arriendoGarantizadoCondiciones} alCambiar={poner('arriendoGarantizadoCondiciones')} maximo={1000} error={errores.arriendoGarantizadoCondiciones} ayuda="Quién lo garantiza, desde cuándo y qué requisitos tiene. Es obligatorio para publicar." />
          )}
          <div className="ancho"><Casilla marcada={form.beneficioIva} alCambiar={poner('beneficioIva')}>Tiene beneficio de IVA</Casilla></div>
        </Seccion>

        <Seccion titulo="Equipamiento">
          <div className="opciones ancho">
            {EQUIPAMIENTO.map((item) => (
              <Casilla
                key={item}
                marcada={form.equipamiento.includes(item)}
                alCambiar={(marcada) => setForm((f) => ({ ...f, equipamiento: EQUIPAMIENTO.filter((otro) => (otro === item ? marcada : f.equipamiento.includes(otro))) }))}
              >
                {item}
              </Casilla>
            ))}
          </div>
        </Seccion>

        <Seccion titulo="Fotos" ayuda="La primera es la portada.">
          <EditorFotos proyectoId={proyecto.id} nombre={proyecto.nombre} iniciales={inicial.imagenes} />
        </Seccion>

        <Seccion titulo="Datos internos" ayuda="Solo se ven en el backoffice. Nada de esta sección aparece en el sitio." interno>
          <CampoTexto ancho etiqueta="Inmobiliaria" valor={form.interno.inmobiliaria} alCambiar={ponerInterno('inmobiliaria')} maximo={120} lista={inmobiliarias} error={errores['interno.inmobiliaria']} ayuda="Elige una de la lista o escribe una nueva." />
          <CampoNumero etiqueta="Comisión" unidad="%" valor={form.interno.comisionPorcentaje} alCambiar={ponerInterno('comisionPorcentaje')} error={errores['interno.comisionPorcentaje']} />
          <CampoNumero etiqueta="Plazo de pago" unidad="días" valor={form.interno.comisionPlazoDias} alCambiar={ponerInterno('comisionPlazoDias')} error={errores['interno.comisionPlazoDias']} />
          <CampoTexto etiqueta="Precios vigentes hasta" tipo="date" valor={form.interno.preciosVigentesHasta} alCambiar={ponerInterno('preciosVigentesHasta')} error={errores['interno.preciosVigentesHasta']} />
          <CampoTexto etiqueta="Contacto" valor={form.interno.contactoNombre} alCambiar={ponerInterno('contactoNombre')} maximo={80} error={errores['interno.contactoNombre']} />
          <CampoTexto etiqueta="Teléfono del contacto" tipo="tel" valor={form.interno.contactoTelefono} alCambiar={ponerInterno('contactoTelefono')} maximo={30} error={errores['interno.contactoTelefono']} />
          <CampoTexto etiqueta="Correo del contacto" tipo="email" valor={form.interno.contactoCorreo} alCambiar={ponerInterno('contactoCorreo')} maximo={160} error={errores['interno.contactoCorreo']} />
          <CampoArea ancho etiqueta="Notas" valor={form.interno.notas} alCambiar={ponerInterno('notas')} maximo={4000} error={errores['interno.notas']} />
          <EditorDocumentos proyectoId={proyecto.id} iniciales={inicial.documentos} />
        </Seccion>
      </fieldset>

      <div className="guardado">
        <Aviso mensaje={mensaje} hayCambios={hayCambios} />
        <div className="acciones">
          {proyecto.publicadoEn === null && permisos.includes('proyectos:eliminar') && (
            <BotonConfirmar className="btn btn--peligro" titulo="¿Eliminar este borrador?" texto="Se borrarán sus datos, fotos y documentos. Esta acción no se puede deshacer." confirmar="Eliminar borrador" peligro disabled={trabajando} alConfirmar={() => eliminarProyecto(proyecto.id)}>
              Eliminar borrador
            </BotonConfirmar>
          )}
          {estaPublicado && puedePublicar && (
            <BotonConfirmar className="btn" titulo="¿Archivar este proyecto?" texto="Dejará de verse en el sitio. Sus datos se conservan y puedes volver a publicarlo." confirmar="Archivar" disabled={trabajando || hayCambios} alConfirmar={archivar}>
              Archivar
            </BotonConfirmar>
          )}
          {puedeEditar && <button type="submit" className={estaPublicado ? 'btn btn--principal' : 'btn'} disabled={trabajando || !hayCambios} aria-busy={trabajando}>Guardar cambios</button>}
          {!estaPublicado && puedePublicar && (
            <button type="button" className="btn btn--principal" disabled={trabajando || faltantes.length > 0} aria-busy={trabajando} onClick={publicar}>{hayCambios ? 'Guardar y publicar' : 'Publicar'}</button>
          )}
        </div>
      </div>
    </form>
  );
}

function Seccion({ titulo, ayuda, interno, children }: { titulo: string; ayuda?: ReactNode; interno?: boolean; children: ReactNode }) {
  return (
    <section className={interno ? 'seccion interno' : 'seccion'} aria-label={titulo}>
      <div className="seccion__titulo"><h2>{titulo}</h2>{ayuda && <p>{ayuda}</p>}</div>
      <div className="seccion__campos">{children}</div>
    </section>
  );
}

/** Un error se mantiene hasta resolverlo; una confirmación desaparece al volver a editar. */
function Aviso({ mensaje, hayCambios }: { mensaje?: { tipo: 'ok' | 'error'; texto: string }; hayCambios: boolean }) {
  const visible = mensaje?.tipo === 'error' || !hayCambios ? mensaje : undefined;
  return (
    <p className={visible ? `guardado__mensaje guardado__mensaje--${visible.tipo}` : 'guardado__mensaje'} role="status">
      {visible?.texto ?? (hayCambios ? 'Hay cambios sin guardar.' : '')}
    </p>
  );
}

/** Error de una lista o de cualquiera de sus elementos: 'cercanias' o 'cercanias.3'. */
const primerError = (errores: Record<string, string>, campo: string): string | undefined =>
  Object.entries(errores).find(([ruta]) => ruta === campo || ruta.startsWith(`${campo}.`))?.[1];

/** Pide confirmación antes de cerrar la pestaña o seguir un enlace con cambios sin guardar. */
function useAvisoAlSalir(hayCambios: boolean) {
  useEffect(() => {
    if (!hayCambios) return;
    const alCerrar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    const alSeguirEnlace = (evento: MouseEvent) => {
      const enlace = (evento.target as Element).closest('a');
      if (!enlace || enlace.target === '_blank') return;
      if (window.confirm('Hay cambios sin guardar. ¿Quieres salir y perderlos?')) return;
      evento.preventDefault();
      evento.stopPropagation();
    };
    window.addEventListener('beforeunload', alCerrar);
    document.addEventListener('click', alSeguirEnlace, true);
    return () => {
      window.removeEventListener('beforeunload', alCerrar);
      document.removeEventListener('click', alSeguirEnlace, true);
    };
  }, [hayCambios]);
}
