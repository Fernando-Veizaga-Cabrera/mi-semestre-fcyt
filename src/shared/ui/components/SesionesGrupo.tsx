// Lista de las clases de un grupo: día, hora y aula. La auxiliatura se marca con "Aux."
import { DIAS, nombreDocente } from "../../data/datos";
import type { Grupo } from "../../types";

export function SesionesGrupo({ grupo }: { grupo: Grupo }) {
  return (
    <ul className="sesiones">
      {grupo.sesiones.map((s, i) => (
        <li key={i} className={s.t === "A" ? "aux" : ""} title={s.t === "A" ? "Auxiliatura con " + nombreDocente(s.doc) : undefined}>
          {s.t === "A" && <span className="etq">Aux.</span>}
          <span className="num">
            {DIAS[s.d]} {s.i}–{s.f}
          </span>
          <span className="muted"> · {s.a}</span>
        </li>
      ))}
    </ul>
  );
}
