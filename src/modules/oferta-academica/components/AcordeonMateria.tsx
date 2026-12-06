// Una materia de la oferta: se abre para ver sus grupos y elegir uno
import { useEstado } from "../../../shared/context/EstadoContext";
import { Icono } from "../../../shared/ui/components/Icono";
import { NombreDocente } from "../../../shared/ui/components/NombreDocente";
import { docentePrincipal, obtenerTurno } from "../../../shared/utils/horario";
import { SesionesGrupo } from "../../../shared/ui/components/SesionesGrupo";
import type { Materia } from "../../../shared/types";
import { usePlanificar } from "../../planificar-semestre/usePlanificar";

export function AcordeonMateria({ m }: { m: Materia }) {
  const { estado, actualizar } = useEstado();
  const { elegirGrupo } = usePlanificar();
  const abierta = estado.oferta.abiertas.includes(m.id);

  const alternar = () =>
    actualizar((s) => {
      const a = s.oferta.abiertas;
      s.oferta.abiertas = a.includes(m.id) ? a.filter((c) => c !== m.id) : [...a, m.id];
    });

  return (
    <div className={`acc ${abierta ? "open" : ""}`}>
      <button className="acc-h" aria-expanded={abierta} onClick={alternar} data-materia={m.id}>
        <span style={{ flex: 1 }}>
          <b style={{ fontSize: 16 }}>{m.nombre}</b> <span className="muted small num">· {m.codigo}</span>
        </span>
        <span className="badge b-neutral">
          Nivel {m.nivel} · {m.grupos.length} {m.grupos.length === 1 ? "grupo" : "grupos"}
        </span>
        <Icono nombre="chev" tam={18} grosor={2.2} className="chev" />
      </button>
      <div className="acc-b">
        <div>
          <div className="in">
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Grupo</th>
                    <th>Docente</th>
                    <th>Días, horas y aulas</th>
                    <th>Turno</th>
                    <th>
                      <span className="sr">Acción</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {m.grupos.map((g) => (
                    <tr key={g.id} className="row-hover">
                      <td>
                        <b>{g.id}</b>
                      </td>
                      <td>
                        <NombreDocente clave={docentePrincipal(g)} materia={m} grupo={g} />
                      </td>
                      <td>
                        <SesionesGrupo grupo={g} />
                      </td>
                      <td>{obtenerTurno(g)}</td>
                      <td style={{ textAlign: "right" }}>
                        {estado.seleccion[m.id] === g.id ? (
                          <span className="badge b-ok">En tu horario</span>
                        ) : (
                          <button
                            className="btn btn-secondary btn-sm"
                            data-grupo={g.id}
                            onClick={() => elegirGrupo(m.id, g.id, "oferta")}
                          >
                            Elegir grupo
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
