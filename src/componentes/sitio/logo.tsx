import Link from 'next/link';

export function Logo({ chico = false }: { chico?: boolean }) {
  return (
    <Link className={chico ? 'logo logo--chico' : 'logo'} href="/" aria-label="GSG Inversiones, ir al inicio">
      <span className="logo__sigla">GSG</span>{' '}
      <span className="logo__nombre">INVERSIONES</span>
    </Link>
  );
}
