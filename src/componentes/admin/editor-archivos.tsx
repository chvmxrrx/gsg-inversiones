'use client';

import { MAXIMO_IMAGENES, formatoFechaHora, formatoNumero, type DocumentoProyecto, type ImagenProyecto, type TipoArchivo } from '@/contrato';
import Image from 'next/image';
import { useState } from 'react';
import { agregarDocumento, agregarImagen, eliminarDocumento, eliminarImagen, enlaceDocumento, ordenarImagenes } from '@/lib/acciones/proyectos';
import { formatosDe, subirArchivo } from '@/lib/subir';
import { BotonConfirmar } from './dialogo';

/** Sube los archivos de a uno, para que un error en uno no detenga a los demás. */
function useSubidas() {
  const [progreso, setProgreso] = useState<string>();
  const [fallas, setFallas] = useState<string[]>([]);
  const subirTodos = async (archivos: File[], subir: (archivo: File) => Promise<string | undefined>) => {
    setFallas([]);
    for (const [indice, archivo] of archivos.entries()) {
      setProgreso(archivos.length > 1 ? `Subiendo ${indice + 1} de ${archivos.length}…` : 'Subiendo…');
      const falla = await subir(archivo);
      if (falla) setFallas((actual) => [...actual, falla]);
    }
    setProgreso(undefined);
  };
  return { progreso, fallas, setFallas, subirTodos };
}

function Fallas({ lista }: { lista: string[] }) {
  if (lista.length === 0) return null;
  return <div className="aviso aviso--error" role="alert"><ul>{lista.map((falla) => <li key={falla}>{falla}</li>)}</ul></div>;
}

interface PropsBoton {
  texto: string;
  tipo: TipoArchivo;
  progreso?: string;
  lleno?: boolean;
  alElegir: (archivos: File[]) => void;
}

function BotonSubir({ texto, tipo, progreso, lleno = false, alElegir }: PropsBoton) {
  return (
    <span className="btn subir">
      <span role="status">{progreso ?? texto}</span>
      <input
        type="file"
        multiple
        accept={formatosDe(tipo)}
        disabled={progreso !== undefined || lleno}
        aria-label={texto}
        onChange={(evento) => {
          alElegir([...(evento.currentTarget.files ?? [])]);
          evento.currentTarget.value = '';
        }}
      />
    </span>
  );
}

export function EditorFotos({ proyectoId, nombre, iniciales }: { proyectoId: string; nombre: string; iniciales: ImagenProyecto[] }) {
  const [fotos, setFotos] = useState(iniciales);
  const { progreso, fallas, setFallas, subirTodos } = useSubidas();

  const agregar = (archivos: File[]) =>
    subirTodos(archivos, async (archivo) => {
      const subida = await subirArchivo(proyectoId, 'imagen', archivo);
      if (!subida.ok) return subida.mensaje;
      const imagen = await agregarImagen(proyectoId, subida.datos.ruta);
      if (!imagen.ok) return imagen.mensaje;
      setFotos((actual) => [...actual, imagen.datos]);
      return undefined;
    });

  const mover = async (desde: number, hasta: number) => {
    const anterior = fotos;
    const orden = [...fotos];
    const [foto] = orden.splice(desde, 1);
    if (!foto) return;
    orden.splice(hasta, 0, foto);
    setFotos(orden); // Se ve de inmediato y se deshace si el servidor no lo acepta.
    const resultado = await ordenarImagenes(proyectoId, orden.map(({ id }) => id));
    setFallas(resultado.ok ? [] : [resultado.mensaje]);
    if (!resultado.ok) setFotos(anterior);
  };

  const eliminar = async (id: string) => {
    const resultado = await eliminarImagen(proyectoId, id);
    if (resultado.ok) setFotos((actual) => actual.filter((foto) => foto.id !== id));
    return resultado;
  };

  return (
    <div className="grupo ancho">
      <Fallas lista={fallas} />
      {fotos.length > 0 && (
        <ul className="fotos">
          {fotos.map((foto, indice) => (
            <li className="foto-item" key={foto.id}>
              <div className="foto-item__marco">
                {indice === 0 && <span className="foto-item__portada">Portada</span>}
                <Image src={foto.url} alt={`Foto ${indice + 1} de ${nombre}`} fill sizes="240px" />
              </div>
              <div className="foto-item__acciones">
                <button type="button" className="mover" disabled={indice === 0} onClick={() => void mover(indice, indice - 1)} aria-label={`Adelantar foto ${indice + 1}`}>←</button>
                <button type="button" className="mover" disabled={indice === fotos.length - 1} onClick={() => void mover(indice, indice + 1)} aria-label={`Atrasar foto ${indice + 1}`}>→</button>
                {indice > 0 && <button type="button" className="btn-texto" onClick={() => void mover(indice, 0)}>Usar de portada</button>}
                <BotonConfirmar className="btn-texto btn-texto--peligro" titulo="¿Eliminar esta foto?" texto="Se quitará del proyecto y del sitio. Esta acción no se puede deshacer." confirmar="Eliminar foto" peligro alConfirmar={() => eliminar(foto.id)}>
                  Eliminar
                </BotonConfirmar>
              </div>
            </li>
          ))}
        </ul>
      )}
      <BotonSubir texto="Agregar fotos" tipo="imagen" progreso={progreso} lleno={fotos.length >= MAXIMO_IMAGENES} alElegir={(archivos) => void agregar(archivos)} />
      <p className="campo__ayuda">JPG, PNG o WebP. Hasta {MAXIMO_IMAGENES} fotos. Se guardan al subirlas.</p>
    </div>
  );
}

const tamano = (bytes: number): string =>
  bytes < 1024 * 1024 ? `${formatoNumero(Math.max(1, Math.round(bytes / 1024)))} KB` : `${formatoNumero(Math.round((bytes / 1024 / 1024) * 10) / 10)} MB`;

export function EditorDocumentos({ proyectoId, iniciales }: { proyectoId: string; iniciales: DocumentoProyecto[] }) {
  const [documentos, setDocumentos] = useState(iniciales);
  const { progreso, fallas, setFallas, subirTodos } = useSubidas();

  const agregar = (archivos: File[]) =>
    subirTodos(archivos, async (archivo) => {
      const subida = await subirArchivo(proyectoId, 'documento', archivo);
      if (!subida.ok) return subida.mensaje;
      const documento = await agregarDocumento(proyectoId, subida.datos.ruta, archivo.name);
      if (!documento.ok) return documento.mensaje;
      setDocumentos((actual) => [documento.datos, ...actual]);
      return undefined;
    });

  const abrir = async (id: string) => {
    const resultado = await enlaceDocumento(proyectoId, id);
    if (!resultado.ok) return setFallas([resultado.mensaje]);
    // El enlace vence en un minuto y descarga el archivo. Un enlace temporal evita el aviso de cambios sin guardar.
    const enlace = document.createElement('a');
    enlace.href = resultado.datos.url;
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    enlace.click();
  };

  const eliminar = async (id: string) => {
    const resultado = await eliminarDocumento(proyectoId, id);
    if (resultado.ok) setDocumentos((actual) => actual.filter((documento) => documento.id !== id));
    return resultado;
  };

  return (
    <div className="grupo ancho">
      <p className="campo__etiqueta">Documentos</p>
      <Fallas lista={fallas} />
      {documentos.length > 0 && (
        <ul className="documentos">
          {documentos.map((documento) => (
            <li key={documento.id}>
              <div>
                <button type="button" className="btn-texto" onClick={() => void abrir(documento.id)}>{documento.nombre}</button>
                <small> {tamano(documento.bytes)}, {formatoFechaHora(documento.creadoEn)}</small>
              </div>
              <BotonConfirmar className="btn-texto btn-texto--peligro" titulo={`¿Eliminar ${documento.nombre}?`} texto="Esta acción no se puede deshacer." confirmar="Eliminar documento" peligro alConfirmar={() => eliminar(documento.id)}>
                Eliminar
              </BotonConfirmar>
            </li>
          ))}
        </ul>
      )}
      <BotonSubir texto="Agregar documentos" tipo="documento" progreso={progreso} alElegir={(archivos) => void agregar(archivos)} />
      <p className="campo__ayuda">Listas de precios, brochures o contratos, en PDF, Excel, Word o imagen. Se guardan al subirlos.</p>
    </div>
  );
}
