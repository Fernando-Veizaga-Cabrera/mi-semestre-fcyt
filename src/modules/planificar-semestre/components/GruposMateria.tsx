// Tabla de grupos de una materia, con el aviso de cruce cuando el grupo choca
import { NOMBRES_DIAS } from "../../../shared/data/datos";
import { useEstado } from "../../../shared/context/EstadoContext";
import { Icono } from "../../../shared/ui/components/Icono";
import { NombreDocente } from "../../../shared/ui/components/NombreDocente";
import { SesionesGrupo } from "../../../shared/ui/components/SesionesGrupo";
import {
  buscarCruce,
  buscarMateria,
  docentePrincipal,
  gruposSinCruce,
  resumenHorario,
} from "../../../shared/utils/horario";
import { usePlanificar } from "../usePlanificar";

export function GruposMateria({ id }: { id: string }) {
  const { estado, actualizar } = useEstado();
  const { elegirGrupo } = usePlanificar();
  const m = buscarMateria(id);
  const aviso = estado.aviso && estado.aviso.materia === m.id ? estado.aviso : null;
  const libres = aviso ? gruposSinCruce(estado.seleccion, m.id) : [];
  const volver = () =>
    actualizar((s) => {
      s.materiaAbierta = null;
      s.aviso = null;
    });

  return (
    <div className="card pad stack">
      <div>
        <button className="btn btn-ghost" style={{ marginLeft: -10 }} onClick={volver} id="volver-materias">
          ‹ Volver a las materias
        </button>
      </div>
      <div>
        <h2 style={{ fontSize: 20 }}>Grupos de {m.nombre}</h2>
        <p className="small muted" style={{ margin: "2px 0 0" }}>
          Código {m.codigo} · Nivel {m.nivel} · {m.grupos.length} {m.grupos.length === 1 ? "grupo" : "grupos"} · Pasa el
          cursor sobre el docente para ver su información
        </p>
      </div>

      {aviso && (
        <div className="alert a-warn" id="aviso" tabIndex={-1} role="alert">
          <Icono nombre="warn" />
          <div className="body">
            <b>Cruce de horario</b>
            <p>
              El grupo {aviso.grupo} de {m.nombre} choca con <b>{aviso.cr.mat.nombre}</b> el{" "}
              {NOMBRES_DIAS[aviso.cr.sesion.d].toLowerCase()} de {aviso.cr.sesion.i} a {aviso.cr.sesion.f}.{" "}
              {libres.length
                ? "Estos grupos entran sin cruces:"
                : `Ningún grupo de ${m.nombre} entra sin cruces con tu horario actual. Puedes cambiar el grupo de ${aviso.cr.mat.nombre}.`}
            </p>
            <div className="row" style={{ marginTop: 10 }}>
              {libres.slice(0, 4).map((g) => (
                <button key={g.id} className="btn btn-primary btn-sm" onClick={() => elegirGrupo(m.id, g.id)}>
                  Elegir {g.id} · {resumenHorario(g)}
                </button>
              ))}
              <button className="btn btn-secondary btn-sm" onClick={() => actualizar((s) => void (s.aviso = null))}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th>Grupo</th>
              <th>Docente</th>
              <th>Días, horas y aulas</th>
              <th>Estado</th>
              <th>
                <span className="sr">Acción</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {m.grupos.map((g) => {
              const cruce = buscarCruce(estado.seleccion, m.id, g);
              const elegido = estado.seleccion[m.id] === g.id;
              return (
                <tr key={g.id} className={`row-hover ${elegido ? "elegido" : aviso && aviso.grupo === g.id ? "cruce" : ""}`}>
                  <td>
                    <b>{g.id}</b>
                  </td>
                  <td>
                    <NombreDocente clave={docentePrincipal(g)} materia={m} grupo={g} />
                  </td>
                  <td>
                    <SesionesGrupo grupo={g} />
                  </td>
                  <td>
                    {elegido ? (
                      <span className="badge b-ok">En tu horario</span>
                    ) : cruce ? (
                      <span className="badge b-warn">Cruce con {cruce.mat.nombre}</span>
                    ) : (
                      <span className="badge b-info">Sin cruces</span>
                    )}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {elegido ? (
                      <button className="btn btn-secondary btn-sm" disabled>
                        Elegido
                      </button>
                    ) : (
                      <button className="btn btn-primary btn-sm" data-grupo={g.id} onClick={() => elegirGrupo(m.id, g.id)}>
                        Elegir grupo
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
