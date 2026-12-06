// Tabla de Horarios: una fila por grupo (igual que en el prototipo de media fidelidad)
import { NombreDocente } from "../../../shared/ui/components/NombreDocente";
import { SesionesGrupo } from "../../../shared/ui/components/SesionesGrupo";
import { docentePrincipal, obtenerTurno } from "../../../shared/utils/horario";
import type { MateriaConGrupo } from "../../../shared/types";

export function TablaGrupos({ filas, conNivel }: { filas: MateriaConGrupo[]; conNivel: boolean }) {
  return (
    <div className="tbl-wrap">
      <table>
        <thead>
          <tr>
            <th>Materia</th>
            {conNivel && <th>Nivel</th>}
            <th>Grupo</th>
            <th>Docente</th>
            <th>Días, horas y aulas</th>
            <th>Turno</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.m.id + f.grupo.id} className="row-hover">
              <td>
                <b>{f.m.nombre}</b>
                <br />
                <span className="xs muted num">{f.m.codigo}</span>
              </td>
              {conNivel && <td>{f.m.nivel}</td>}
              <td>{f.grupo.id}</td>
              <td>
                <NombreDocente clave={docentePrincipal(f.grupo)} materia={f.m} grupo={f.grupo} />
              </td>
              <td>
                <SesionesGrupo grupo={f.grupo} />
              </td>
              <td>{obtenerTurno(f.grupo)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
