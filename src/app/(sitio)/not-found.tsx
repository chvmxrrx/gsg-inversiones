import Link from 'next/link';

export default function NoEncontrado() {
  return (
    <section className="portadilla portadilla--completa">
      <div className="container">
        <h1>Este proyecto ya no está disponible</h1>
        <p className="entradilla">Puede que se haya vendido o que la dirección haya cambiado. Revisa los proyectos que sí están disponibles.</p>
        <Link className="boton boton--primario" href="/proyectos">Ver proyectos</Link>
      </div>
    </section>
  );
}
