'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

interface Props {
  /** Archivo en public/img o foto de un proyecto. null muestra el recuadro pendiente. */
  src: string | null;
  alt: string;
  /** Qué foto va aquí. Se lee mientras la imagen no exista. */
  etiqueta: string;
  proporcion?: '4-5' | '4-3' | '16-10';
  className?: string;
  sizes: string;
  prioridad?: boolean;
}

/** Foto con recuadro de reserva. Al agregar el archivo en public/img, aparece sin cambiar código. */
export function Foto({ src, alt, etiqueta, proporcion, className = '', sizes, prioridad = false }: Props) {
  const imagen = useRef<HTMLImageElement>(null);
  const [pendiente, setPendiente] = useState(src === null);

  useEffect(() => {
    // La imagen pudo fallar antes de que este componente estuviera activo.
    if (imagen.current?.complete && imagen.current.naturalWidth === 0) setPendiente(true);
  }, []);

  const clases = ['foto', proporcion && `foto--${proporcion}`, pendiente && 'foto--sin-imagen', className].filter(Boolean).join(' ');
  return (
    <div className={clases}>
      <span className="foto__etiqueta" aria-hidden="true">{etiqueta}</span>
      {src && (
        <Image ref={imagen} src={src} alt={alt} fill sizes={sizes} preload={prioridad} onError={() => setPendiente(true)} onLoad={() => setPendiente(false)} />
      )}
    </div>
  );
}
