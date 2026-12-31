import { leerComunas } from '@/lib/publico';
import { enlaceWhatsApp } from '@/lib/whatsapp';
import { entorno } from '@/lib/entorno';
import { FormularioContacto } from './formulario-contacto';

interface Props {
  proyecto?: { slug: string; nombre: string; comuna: string };
}

export async function Contacto({ proyecto }: Props) {
  const apiConfigurada = entorno.apiConfigurada;
  const comunas = apiConfigurada
    ? (await leerComunas()).map(({ comuna }) => comuna).sort((a, b) => a.localeCompare(b, 'es'))
    : [];
  const saludo = proyecto
    ? `Hola, GSG Inversiones. Quiero saber más de ${proyecto.nombre}, en ${proyecto.comuna}.`
    : 'Hola, GSG Inversiones. Quiero agendar una asesoría.';
  return (
    <section className="seccion seccion--oscura" id="contacto" aria-labelledby="contacto-titulo">
      <div className="container dos-columnas">
        <div>
          <p className="eyebrow">Contacto</p>
          <h2 id="contacto-titulo">Agenda tu asesoría</h2>
          <p className="entradilla">
            {proyecto
              ? `Cuéntanos tu renta y revisamos contigo si ${proyecto.nombre} calza con lo que buscas.`
              : 'Cuéntanos tu renta y la comuna que te interesa. Te contactamos para revisar tus alternativas.'}
          </p>
          <a className="boton boton--secundario" href={enlaceWhatsApp(saludo)} target="_blank" rel="noopener noreferrer">Escríbenos por WhatsApp</a>
        </div>
        {apiConfigurada ? (
          <FormularioContacto comunas={comunas} proyecto={proyecto} />
        ) : (
          <p className="formulario__estado" role="status">
            El formulario estará disponible cuando conectemos el backend. Por ahora, puedes escribirnos por WhatsApp.
          </p>
        )}
      </div>
    </section>
  );
}
