// Ficha del docente: materias que dicta, horarios, aulas y su semana.
// Una misma materia puede salir en varias carreras con el mismo grupo; aquí se muestra una sola vez.
import { MATERIAS, nombreCarrera, nombreDocente } from "../../../shared/data/datos";
import { useEstado } from "../../../shared/context/EstadoContext";
import { TablaLista } from "../../../shared/ui/components/TablaLista";
import { TablaSemana } from "../../../shared/ui/components/TablaSemana";
import type { MateriaConGrupo } from "../../../shared/types";

// Clases que dicta un docente (solo sus sesiones, sin repetir grupos compartidos entre carreras)
function clasesDelDocente(clave: string) {
  const items: MateriaConGrupo[] = [];
  const carreras = new Set<string>();
  const vistos = new Set<string>();
  for (const m of MATERIAS)
    for (const g of m.grupos) {
      const sesiones = g.sesiones.filter((s) => s.doc === clave);
      if (!sesiones.length) continue;
      carreras.add(m.carrera);
      const firma = m.codigo + g.id + sesiones.map((s) => s.d + s.i).join();
      if (vistos.has(firma)) continue;
      vistos.add(firma);
      items.push({ m, grupo: { id: g.id, sesiones } });
    }
  return { items, carreras: [...carreras] };
}

export function FichaDocente({ clave }: { clave: string }) {
  const { actualizar } = useEstado();
  const nombre = nombreDocente(clave);
  const { items, carreras } = clasesDelDocente(clave);
  const cantidad = new Set(items.map((x) => x.m.codigo)).size;
  const partes = nombre.split(" ");
  const iniciales = (partes[2] || partes[partes.length - 1])[0] + partes[0][0];

  return (
    <div className="stack">
      <div>
        <button
          className="btn btn-ghost"
          style={{ marginLeft: -10 }}
          onClick={() => actualizar((s) => void (s.docentes.seleccion = null))}
        >
          ‹ Volver a Docentes
        </button>
      </div>
      <div className="card pad row" style={{ gap: 16 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "var(--navy-soft)",
            color: "var(--navy)",
            display: "grid",
            placeItems: "center",
            fontWeight: 700,
            flex: "none",
          }}
        >
          {iniciales}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ fontSize: 22 }}>{nombre}</h2>
          <p className="muted small" style={{ margin: "2px 0 0" }}>
            {cantidad} {cantidad === 1 ? "materia" : "materias"} · {carreras.map(nombreCarrera).join(", ")}
          </p>
        </div>
      </div>
      <div className="card pad stack">
        <h3>Materias, horarios y aulas</h3>
        <TablaLista items={items} />
      </div>
      <div className="card pad stack">
        <h3>Semana del docente</h3>
        <TablaSemana items={items} />
      </div>
    </div>
  );
}
