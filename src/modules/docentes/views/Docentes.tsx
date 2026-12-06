// Docentes: lista con buscador a la izquierda y ficha del docente a la derecha
import { useMemo } from "react";
import { DOCENTES, MATERIAS, nombreDocente } from "../../../shared/data/datos";
import { useEstado } from "../../../shared/context/EstadoContext";
import { EstadoVacio, Resaltado } from "../../../shared/ui/components/EstadoVacio";
import { Icono } from "../../../shared/ui/components/Icono";
import { Migas } from "../../../shared/ui/components/Migas";
import { contiene, partirCoincidencia } from "../../../shared/utils/texto";
import { FichaDocente } from "../components/FichaDocente";

// Cuántas materias distintas dicta cada docente (se calcula una sola vez)
function contarMaterias() {
  const r: Record<string, Set<string>> = {};
  for (const m of MATERIAS)
    for (const g of m.grupos) for (const s of g.sesiones) if (s.doc) (r[s.doc] ||= new Set()).add(m.codigo);
  return r;
}

export function Docentes() {
  const { estado, actualizar } = useEstado();
  const { q, seleccion } = estado.docentes;
  const materiasPorDocente = useMemo(() => contarMaterias(), []);
  const claves = Object.keys(DOCENTES)
    .filter((k) => !q || contiene(DOCENTES[k], q))
    .sort((a, b) => DOCENTES[a].localeCompare(DOCENTES[b]));
  // con más de 60 docentes se muestran los primeros y se pide escribir para encontrar el resto
  const visibles = claves.slice(0, 60);

  return (
    <>
      <Migas
        partes={
          seleccion
            ? [
                { texto: "Docentes", href: "#docentes", alHacerClic: () => actualizar((s) => void (s.docentes.seleccion = null)) },
                { texto: nombreDocente(seleccion) },
              ]
            : [{ texto: "Docentes" }]
        }
      />
      <div className="grid-plan">
        <aside className="card pad stack sticky" aria-label="Lista de docentes">
          <h2 style={{ fontSize: 20 }}>Docentes</h2>
          <div className="field">
            <label htmlFor="dq">Buscar por nombre o apellido</label>
            <div className="with-icon">
              <Icono nombre="search" tam={16} grosor={2.2} />
              <input
                id="dq"
                className="input"
                placeholder="Ejemplo: Ureña"
                value={q}
                onChange={(e) => actualizar((s) => void (s.docentes.q = e.target.value))}
              />
            </div>
          </div>
          <span className="help" id="dcount">
            {claves.length} {claves.length === 1 ? "docente" : "docentes"}
            {claves.length > visibles.length ? ` · se muestran ${visibles.length}, escribe un apellido para ver los demás` : ""}
          </span>
          <div className="stack" id="dlist" style={{ gap: 6, maxHeight: 520, overflow: "auto" }}>
            {!claves.length ? (
              <p className="small muted" style={{ margin: "8px 0" }}>
                No encontramos docentes con “{q}”. Revisa cómo está escrito el apellido.
              </p>
            ) : (
              visibles.map((k) => {
                const n = materiasPorDocente[k]?.size ?? 0;
                const marcado = seleccion === k;
                return (
                  <button
                    key={k}
                    className="radio"
                    data-docente={k}
                    style={{
                      textAlign: "left",
                      ...(marcado ? { borderColor: "var(--accent)", background: "var(--accent-soft)" } : {}),
                    }}
                    aria-pressed={marcado}
                    onClick={() => actualizar((s) => void (s.docentes.seleccion = k))}
                  >
                    <span>
                      <b style={{ fontSize: 14 }}>
                        <Resaltado partes={partirCoincidencia(DOCENTES[k], q)} simple={DOCENTES[k]} />
                      </b>
                      <br />
                      <span className="xs muted">
                        {n} {n === 1 ? "materia" : "materias"}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>
        <section style={{ minWidth: 0 }}>
          {seleccion ? (
            <FichaDocente clave={seleccion} />
          ) : (
            <EstadoVacio enTarjeta alto icono="user" titulo="Elige un docente">
              Busca por apellido en la lista de docentes para ver qué materias dicta, sus horarios y sus aulas.
            </EstadoVacio>
          )}
        </section>
      </div>
    </>
  );
}
