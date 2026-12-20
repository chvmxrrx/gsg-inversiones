'use client';

export default function ErrorPanel({ reset }: { reset: () => void }) {
  return (
    <div className="vacio" role="alert">
      <h2>No se pudo cargar esta página</h2>
      <p>El servidor no respondió. Tus datos guardados están a salvo; vuelve a intentarlo en unos segundos.</p>
      <button type="button" className="btn btn--principal" onClick={reset}>Volver a intentar</button>
    </div>
  );
}
