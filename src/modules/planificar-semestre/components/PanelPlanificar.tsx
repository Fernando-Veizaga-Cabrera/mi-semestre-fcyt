// Panel izquierdo: pasos, carrera, nivel, buscar, mis materias y botón principal
import { CARRERAS, buscarCarrera } from "../../../shared/data/datos";
import { useEstado } from "../../../shared/context/EstadoContext";
import { useAvisos } from "../../../shared/ui/components/Avisos";
import { Icono } from "../../../shared/ui/components/Icono";
import { buscarGrupo, buscarMateria, materiasDe, resumenHorario } from "../../../shared/utils/horario";
import { usePlanificar } from "../usePlanificar";

export function PanelPlanificar() {
  const { estado, actualizar, esperar } = useEstado();
  const { cambiarCarrera } = usePlanificar();
  const mostrarAviso = useAvisos();
  const n = Object.keys(estado.seleccion).length;

  // paso 3 cuando ya eligió grupo en todas las materias del nivel o cuando abre la ventana de exportar
  const delNivel = materiasDe(estado.carrera, estado.nivel);
  const nivelCompleto = delNivel.length > 0 && delNivel.every((m) => estado.seleccion[m.id]);
  const paso = !estado.listo ? 1 : nivelCompleto || estado.exportacion.abierta ? 3 : 2;
  const puedeVer = Boolean(estado.carrera && estado.nivel);
  // cada carrera tiene sus niveles (Química y Alimentos llegan hasta el I, las demás hasta el J)
  const niveles = buscarCarrera(estado.carrera)?.niveles ?? ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

  const elegirNivel = async (nivel: string) => {
    const yaVeiaMaterias = estado.listo;
    actualizar((s) => {
      s.nivel = nivel;
      s.filtroMaterias = "";
      if (yaVeiaMaterias) {
        s.materiaAbierta = null;
        s.aviso = null;
        s.cargando = true;
      }
    });
    if (yaVeiaMaterias) {
      await esperar(600);
      actualizar((s) => void (s.cargando = false));
    }
  };

  const verMaterias = async () => {
    actualizar((s) => {
      s.listo = true;
      s.cargando = true;
    });
    await esperar(800);
    actualizar((s) => void (s.cargando = false));
  };

  const quitar = (id: string) => {
    const anterior = estado.seleccion[id];
    const m = buscarMateria(id);
    actualizar((s) => {
      delete s.seleccion[id];
      s.confirmarQuitar = null;
    });
    mostrarAviso("ok", `Quitaste ${m.nombre} de tu horario.`, {
      texto: "Deshacer",
      hacer: () => actualizar((s) => void (s.seleccion[id] = anterior)),
    });
  };

  const abrirExportar = () =>
    actualizar((s) => {
      s.exportacion = { abierta: true, ventana: true, fase: "elegir", fmt: "png", pct: 0 };
    });

  return (
    <aside className="card pad sticky stack" aria-label="Panel para planificar">
      <div>
        <h2 style={{ fontSize: 20 }}>Planificar semestre</h2>
        <div className="steps" aria-label={`Paso ${paso} de 3`}>
          {["Carrera y nivel", "Materias y grupos", "Revisar y exportar"].map((t, i) => (
            <div key={t} className={`step ${i + 1 < paso ? "done" : i + 1 === paso ? "now" : ""}`}>
              <i />
              {i + 1}. {t}
            </div>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="carrera">Carrera</label>
        <select id="carrera" className="select" value={estado.carrera} onChange={(e) => cambiarCarrera(e.target.value)}>
          <option value="" disabled>
            Elige tu carrera
          </option>
          {CARRERAS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <span id="lbl-nivel" style={{ fontSize: 13, fontWeight: 600 }}>
          Nivel
        </span>
        <div className="seg" role="group" aria-labelledby="lbl-nivel">
          {niveles.map((l) => (
            <button key={l} type="button" aria-pressed={estado.nivel === l} onClick={() => elegirNivel(l)}>
              {l}
            </button>
          ))}
        </div>
        <span className="help">El nivel es el semestre del plan de estudios (A = primero).</span>
      </div>

      <div className="field">
        <label htmlFor="plan-q">Buscar</label>
        <div className="with-icon">
          <Icono nombre="search" tam={16} grosor={2.2} />
          <input
            id="plan-q"
            className="input"
            placeholder="Buscar materia de tu nivel"
            value={estado.filtroMaterias}
            disabled={!estado.listo}
            onChange={(e) =>
              actualizar((s) => {
                s.filtroMaterias = e.target.value;
                s.materiaAbierta = null;
              })
            }
          />
        </div>
      </div>

      {estado.listo && n > 0 && (
        <div className="stack" style={{ gap: 10 }}>
          <div className="row between">
            <span style={{ fontWeight: 600, fontSize: 14 }}>Mis materias ({n})</span>
            <span className="badge b-ok">Sin cruces</span>
          </div>
          <div className="mine">
            {Object.entries(estado.seleccion).map(([c, id]) => {
              const m = buscarMateria(c);
              const g = buscarGrupo(c, id);
              return estado.confirmarQuitar === c ? (
                <div key={c} className="confirm" role="alertdialog" aria-label="Confirmar quitar materia">
                  <p>
                    ¿Quitar <b>{m.nombre} (grupo {id})</b> de tu horario? Puedes volver a elegirla después.
                  </p>
                  <div className="row" style={{ justifyContent: "flex-end" }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => actualizar((s) => void (s.confirmarQuitar = null))}>
                      Cancelar
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => quitar(c)}>
                      Quitar materia
                    </button>
                  </div>
                </div>
              ) : (
                <div key={c} className="mine-item">
                  <div className="t">
                    <b>{m.nombre}</b>
                    <span>
                      Grupo {id} · {resumenHorario(g)}
                    </span>
                  </div>
                  <button
                    className="icon-btn"
                    aria-label={`Quitar ${m.nombre} de mi horario`}
                    title="Quitar"
                    onClick={() => actualizar((s) => void (s.confirmarQuitar = c))}
                  >
                    <Icono nombre="trash" tam={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="stack" style={{ gap: 8, marginTop: 4 }}>
        {!estado.listo ? (
          <>
            <button className="btn btn-primary btn-lg" disabled={!puedeVer} onClick={verMaterias}>
              Ver materias
            </button>
            {!puedeVer && (
              <span className="help" style={{ textAlign: "center" }}>
                Elige tu carrera y tu nivel para continuar.
              </span>
            )}
          </>
        ) : (
          <>
            <button className="btn btn-primary btn-lg" id="btn-exportar" disabled={!n} onClick={abrirExportar}>
              <Icono nombre="down" tam={16} grosor={2.2} /> Exportar horario
            </button>
            {!n && (
              <span className="help" style={{ textAlign: "center" }}>
                Elige al menos un grupo para exportar tu horario.
              </span>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
