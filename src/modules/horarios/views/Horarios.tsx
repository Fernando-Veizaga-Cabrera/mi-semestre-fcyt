// Horarios por carrera: primero la carrera, después nivel, turno y búsqueda
import { ACTUALIZADO, CARRERAS, GESTION, buscarCarrera, nombreCarrera, nombreDocente } from "../../../shared/data/datos";
import { useEstado } from "../../../shared/context/EstadoContext";
import { EstadoVacio } from "../../../shared/ui/components/EstadoVacio";
import { Icono } from "../../../shared/ui/components/Icono";
import { Migas } from "../../../shared/ui/components/Migas";
import { Pestanas } from "../../../shared/ui/components/Pestanas";
import { TablaSemana } from "../../../shared/ui/components/TablaSemana";
import { materiasDe, obtenerTurno } from "../../../shared/utils/horario";
import { contiene } from "../../../shared/utils/texto";
import type { MateriaConGrupo } from "../../../shared/types";
import type { Estado } from "../../../shared/context/estadoInicial";
import { TablaGrupos } from "../components/TablaGrupos";

const TURNOS = ["Todos", "Mañana", "Tarde", "Noche"];

export function Horarios() {
  const { estado, actualizar, esperar } = useEstado();
  const h = estado.horarios;
  // si ya eligió su carrera en Planificar semestre, se usa aquí también
  const carrera = h.carrera || estado.carrera;
  const turnoElegido = h.turno && h.turno !== "Todos" ? h.turno : "";
  const textoNivel = h.nivel ? `del nivel ${h.nivel}` : "de todos los niveles";
  const niveles = buscarCarrera(carrera)?.niveles ?? ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

  // filtros con un momento de carga, como si se consultara al servidor
  const filtrar = async (cambio: (s: Estado) => void) => {
    actualizar((s) => {
      cambio(s);
      s.horarios.cargando = true;
    });
    await esperar(500);
    actualizar((s) => void (s.horarios.cargando = false));
  };
  const elegirCarrera = (c: string) =>
    filtrar((s) => {
      s.horarios.carrera = c;
      // si el nivel elegido no existe en la otra carrera, se quita
      if (s.horarios.nivel && !buscarCarrera(c)?.niveles.includes(s.horarios.nivel)) s.horarios.nivel = "";
    });
  const elegirNivel = (n: string) => filtrar((s) => void (s.horarios.nivel = n));
  const elegirTurno = (t: string) => filtrar((s) => void (s.horarios.turno = t));

  const materias = materiasDe(carrera, h.nivel);
  const filas: MateriaConGrupo[] = [];
  for (const m of materias)
    for (const g of m.grupos) {
      const turnoOk = !turnoElegido || obtenerTurno(g) === turnoElegido;
      const docentes = [...new Set(g.sesiones.map((s) => nombreDocente(s.doc)))].join(" ");
      const busquedaOk = !h.q || contiene(m.nombre + " " + m.codigo + " " + docentes, h.q);
      if (turnoOk && busquedaOk) filas.push({ m, grupo: g });
    }
  const totalGrupos = materias.reduce((t, m) => t + m.grupos.length, 0);

  let contenido;
  if (!carrera) {
    contenido = (
      <EstadoVacio icono="cal" titulo="Elige tu carrera">
        Primero elige tu carrera y después, si quieres, el nivel y el turno para ver los horarios de cada grupo.
      </EstadoVacio>
    );
  } else if (h.cargando) {
    contenido = (
      <div className="stack">
        <div className="loading-row">
          <span className="spin" />
          Cargando horarios…
        </div>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="sk" style={{ height: 40 }} />
        ))}
      </div>
    );
  } else if (!materias.length) {
    contenido = (
      <EstadoVacio icono="info" titulo={`No hay horarios para el nivel ${h.nivel}`}>
        {nombreCarrera(carrera)} no tiene materias de ese nivel en la gestión {GESTION}.
      </EstadoVacio>
    );
  } else if (!filas.length && h.q) {
    contenido = (
      <EstadoVacio
        icono="search"
        titulo={`No encontramos “${h.q}” en este horario`}
        acciones={
          <button className="btn btn-secondary" onClick={() => actualizar((s) => void (s.horarios.q = ""))}>
            Borrar búsqueda
          </button>
        }
      >
        Revisa cómo está escrito o busca por el código de la materia.
      </EstadoVacio>
    );
  } else if (!filas.length) {
    contenido = (
      <EstadoVacio
        icono="moon"
        titulo={`No hay grupos en el turno de la ${turnoElegido.toLowerCase()}`}
        acciones={
          <button className="btn btn-secondary" onClick={() => elegirTurno("Todos")}>
            Ver todos los turnos
          </button>
        }
      >
        {h.nivel ? `El nivel ${h.nivel}` : "Ningún nivel"} de {nombreCarrera(carrera)} no tiene clases en ese turno esta
        gestión. Prueba con otro turno.
      </EstadoVacio>
    );
  } else {
    contenido = (
      <>
        {h.tab === "semana" ? <TablaSemana items={filas} /> : <TablaGrupos filas={filas} conNivel={!h.nivel} />}
        <p className="small muted" style={{ textAlign: "center", margin: "14px 0 0" }}>
          Mostrando {filas.length} de {totalGrupos} grupos {textoNivel}
        </p>
      </>
    );
  }

  const desactivado = !carrera;
  return (
    <>
      <Migas partes={[{ texto: "Horarios", href: "#horarios" }, { texto: h.tab === "semana" ? "Semana" : "Lista" }]} />
      <div className="page-head">
        <div>
          <h1>Horarios por carrera</h1>
          <p className="muted">
            {carrera ? nombreCarrera(carrera) + " · " : ""}Gestión {GESTION} · Actualizado el {ACTUALIZADO}
          </p>
        </div>
        <Pestanas
          etiqueta="Vista"
          opciones={[
            { valor: "lista", texto: "Lista" },
            { valor: "semana", texto: "Semana" },
          ]}
          elegida={h.tab}
          alElegir={(v) => actualizar((s) => void (s.horarios.tab = v))}
        />
      </div>
      <div className="card pad" style={{ marginBottom: 16 }}>
        <div className="row" style={{ gap: 16, alignItems: "flex-start" }}>
          <div className="field" style={{ flex: "1 1 220px" }}>
            <label htmlFor="h-car">Carrera</label>
            <select id="h-car" className="select" value={carrera} onChange={(e) => elegirCarrera(e.target.value)}>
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
            <span style={{ fontSize: 13, fontWeight: 600 }} id="h-nv">
              Nivel
            </span>
            <div className="seg" role="group" aria-labelledby="h-nv">
              {niveles.map((l) => (
                <button key={l} aria-pressed={h.nivel === l} disabled={desactivado} onClick={() => elegirNivel(l)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span style={{ fontSize: 13, fontWeight: 600 }} id="h-tu">
              Turno
            </span>
            <div className="chips" role="group" aria-labelledby="h-tu">
              {TURNOS.map((t) => (
                <button key={t} className="chip" aria-pressed={h.turno === t} disabled={desactivado} onClick={() => elegirTurno(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="field" style={{ flex: "1 1 240px" }}>
            <label htmlFor="h-q">Buscar</label>
            <div className="with-icon">
              <Icono nombre="search" tam={16} grosor={2.2} />
              <input
                id="h-q"
                className="input"
                placeholder="Materia o docente de este horario"
                value={h.q}
                disabled={desactivado}
                onChange={(e) => actualizar((s) => void (s.horarios.q = e.target.value))}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="card pad" id="hor-contenido">
        {contenido}
      </div>
    </>
  );
}
