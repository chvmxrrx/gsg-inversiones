import Link from 'next/link';

export default function NoEncontrado() {
  return (
    <div className="vacio">
      <h2>Este proyecto no existe</h2>
      <p>Puede que otra persona haya eliminado el borrador.</p>
      <Link className="btn" href="/admin/proyectos">Ver los proyectos</Link>
    </div>
  );
}
