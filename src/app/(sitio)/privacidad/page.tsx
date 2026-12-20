import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Política de privacidad', robots: { index: false } };

// Borrador. Antes de publicar: completar los datos entre corchetes y revisarlo con un abogado.
export default function Privacidad() {
  return (
    <>
      <section className="portadilla" aria-labelledby="privacidad-titulo">
        <div className="container">
          <h1 id="privacidad-titulo">Política de privacidad</h1>
          <p className="entradilla">Qué datos pedimos, para qué los usamos y cómo puedes pedir que los corrijamos o eliminemos.</p>
        </div>
      </section>
      <section className="seccion seccion--clara">
        <div className="container texto-legal">
          <p className="texto-legal__aviso">Borrador en revisión. Última edición: diciembre de 2026.</p>
          <h2>Quién es responsable</h2>
          <p>[Razón social], RUT [RUT], con domicilio en [domicilio], Santiago, Chile. Para cualquier consulta sobre tus datos, escríbenos a [correo de contacto].</p>
          <h2>Qué datos recibimos</h2>
          <p>Los que escribes en el formulario: nombre, teléfono, renta líquida y comuna o proyecto de interés. Junto con ellos guardamos la página desde la que escribiste y la campaña publicitaria que te trajo, si corresponde.</p>
          <p>Si respondes un formulario nuestro dentro de una red social o un buscador, esa plataforma nos entrega los datos que completaste ahí.</p>
          <h2>Para qué los usamos</h2>
          <ul>
            <li>Contactarte por la asesoría que pediste.</li>
            <li>Evaluar, de forma referencial, qué alternativas se ajustan a tu renta.</li>
            <li>Saber qué avisos funcionan, sin crear perfiles de navegación.</li>
          </ul>
          <p>Los tratamos con tu autorización, que puedes retirar cuando quieras. No vendemos tus datos. Solo los compartimos con una inmobiliaria o un banco si nos lo pides para avanzar en una compra.</p>
          <h2>Dónde y por cuánto tiempo los guardamos</h2>
          <p>Se almacenan en servidores de nuestros proveedores de tecnología, que pueden estar fuera de Chile, con acceso restringido a las personas que atienden tu solicitud. Los conservamos hasta [plazo] después del último contacto, y luego los eliminamos.</p>
          <h2>Tus derechos</h2>
          <p>Puedes pedir acceso a tus datos, corregirlos, eliminarlos, oponerte a su uso o solicitar una copia. Escríbenos a [correo de contacto] y te responderemos dentro de los plazos que fija la ley chilena.</p>
          <h2>Cookies</h2>
          <p>Este sitio no usa cookies de publicidad. Durante tu visita guardamos en tu navegador la página de llegada y la campaña, y se borran al cerrar la pestaña. El mapa de cada proyecto es de Google y solo se carga si lo abres.</p>
        </div>
      </section>
    </>
  );
}
