// Horario en forma de lista: una fila por cada clase, ordenadas por día y hora
import { NOMBRES_DIAS, TIPOS, nombreDocente } from "../../data/datos";
import { minutos } from "../../utils/horario";
import type { MateriaConGrupo } from "../../types";

export function TablaLista({ items }: { items: MateriaConGrupo[] }) {
  const filas = items
    .flatMap((x) => x.grupo.sesiones.map((s) => ({ ...x, s })))
    .sort((a, b) => a.s.d - b.s.d || minutos(a.s.i) - minutos(b.s.i));
  return (
    <div className="tbl-wrap">
      <table>
        <thead>
          <tr>
            <th>Día</th>
            <th>Hora</th>
            <th>Materia</th>
            <th>Grupo</th>
            <th>Tipo</th>
            <th>Docente</th>
            <th>Aula</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((r, i) => (
            <tr key={i} className="row-hover">
              <td>{NOMBRES_DIAS[r.s.d]}</td>
              <td className="num" style={{ whiteSpace: "nowrap" }}>
                {r.s.i}–{r.s.f}
              </td>
              <td>
                <b>{r.m.nombre}</b>
              </td>
              <td>{r.grupo.id}</td>
              <td>{TIPOS[r.s.t]}</td>
              <td>{nombreDocente(r.s.doc)}</td>
              <td>{r.s.a}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
