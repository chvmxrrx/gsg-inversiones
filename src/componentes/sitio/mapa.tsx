'use client';

import { useState } from 'react';

/** El mapa de Google se carga solo si la persona lo abre: la página parte más liviana y sin sus cookies. */
export function Mapa({ direccion }: { direccion: string }) {
  const [abierto, setAbierto] = useState(false);
  const consulta = encodeURIComponent(direccion);
  return (
    <div className="mapa">
      {abierto ? (
        <iframe title={`Mapa de ${direccion}`} src={`https://maps.google.com/maps?q=${consulta}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer" />
      ) : (
        <button className="boton boton--contorno" type="button" onClick={() => setAbierto(true)}>Ver mapa</button>
      )}
      <a className="enlace enlace--oscuro" href={`https://www.google.com/maps/search/?api=1&query=${consulta}`} target="_blank" rel="noopener noreferrer">Abrir en Google Maps</a>
    </div>
  );
}
