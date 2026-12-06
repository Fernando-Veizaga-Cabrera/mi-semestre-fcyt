// Migas de pan: Inicio › Sección › Página actual
import { Fragment } from "react";

export interface Miga {
  texto: string;
  href?: string; // si no tiene, es la página actual
  alHacerClic?: () => void;
}

export function Migas({ partes }: { partes: Miga[] }) {
  return (
    <nav className="migasDePan" aria-label="Ruta">
      <a href="#planificar">Inicio</a>
      {partes.map((p, i) => (
        <Fragment key={i}>
          {" "}
          <span aria-hidden="true">›</span>{" "}
          {i === partes.length - 1 || !p.href ? (
            <b aria-current="page">{p.texto}</b>
          ) : (
            <a
              href={p.href}
              onClick={(e) => {
                if (p.alHacerClic) {
                  e.preventDefault();
                  p.alHacerClic();
                }
              }}
            >
              {p.texto}
            </a>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
