import Link from 'next/link';
import { hoyEnChile } from '@/contrato';
import { Logo } from './logo';

export function Pie() {
  return (
    <footer className="footer">
      <div className="container footer__fila">
        <Logo chico />
        <p>Gestión y asesoría inmobiliaria · Santiago, Chile</p>
        <div className="footer__enlaces">
          <Link className="enlace" href="/privacidad">Privacidad</Link>
          <a className="enlace" href="https://www.instagram.com/gsg_inversioninmobiliaria" target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
        <p>© {hoyEnChile().slice(0, 4)} GSG Inversiones</p>
      </div>
    </footer>
  );
}
