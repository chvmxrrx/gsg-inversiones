'use client';

export default function ErrorSitio({ reset }: { reset: () => void }) {
  return (
    <section className="portadilla portadilla--completa">
      <div className="container">
        <h1>No pudimos cargar esta página</h1>
        <p className="entradilla">La información de los proyectos no está disponible en este momento. Prueba de nuevo en unos segundos.</p>
        <button className="boton boton--primario" type="button" onClick={reset}>Volver a intentar</button>
      </div>
    </section>
  );
}
