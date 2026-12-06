// Tarjetas con las materias del nivel elegido
import { useEstado } from "../../../shared/context/EstadoContext";
import { EstadoVacio } from "../../../shared/ui/components/EstadoVacio";
import { Icono } from "../../../shared/ui/components/Icono";
import { materiasDe } from "../../../shared/utils/horario";
import { nombreCarrera } from "../../../shared/data/datos";
import { contiene } from "../../../shared/utils/texto";

export function CargandoMaterias({ nivel }: { nivel: string }) {
  return (
    <div className="card pad stack">
      <div className="loading-row">
        <span className="spin" />
        Cargando las materias del nivel {nivel}…
      </div>
      <div className="mat-list">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="mat">
            <div className="sk" style={{ height: 14, width: "50%" }} />
            <div className="sk" style={{ height: 20, width: "80%" }} />
            <div className="sk" style={{ height: 36 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ListaMaterias() {
  const { estado, actualizar } = useEstado();
  const todas = materiasDe(estado.carrera, estado.nivel);
  const conGrupo = todas.filter((m) => estado.seleccion[m.id]).length;
  const filtro = estado.filtroMaterias.trim();
  const mats = filtro ? todas.filter((m) => contiene(m.nombre + " " + m.codigo, filtro)) : todas;

  if (!todas.length)
    return (
      <EstadoVacio
        enTarjeta
        icono="info"
        titulo={`No hay materias habilitadas para el nivel ${estado.nivel}`}
        acciones={
          <button className="btn btn-secondary" onClick={() => actualizar((s) => void (s.nivel = "A"))}>
            Ver nivel A
          </button>
        }
      >
        Esta gestión no tiene materias de ese nivel para {nombreCarrera(estado.carrera)}. Prueba con otro nivel.
      </EstadoVacio>
    );

  if (!mats.length)
    return (
      <EstadoVacio
        enTarjeta
        icono="search"
        titulo={`No hay materias del nivel ${estado.nivel} con “${estado.filtroMaterias}”`}
        acciones={
          <button className="btn btn-secondary" onClick={() => actualizar((s) => void (s.filtroMaterias = ""))}>
            Borrar búsqueda
          </button>
        }
      >
        Revisa cómo está escrito o busca por el código de la materia.
      </EstadoVacio>
    );

  return (
    <div className="card pad stack">
      <div className="row between">
        <div>
          <h2 style={{ fontSize: 20 }}>Materias del nivel {estado.nivel}</h2>
          <p className="small muted" style={{ margin: "2px 0 0" }}>
            {nombreCarrera(estado.carrera)} · {todas.length} materias · elige un grupo por materia
          </p>
        </div>
        <span className={`badge ${conGrupo === todas.length ? "b-ok" : "b-neutral"}`} aria-live="polite">
          {conGrupo} de {todas.length} con grupo
        </span>
      </div>
      {conGrupo === todas.length && (
        <div className="alert a-ok">
          <Icono nombre="ok" grosor={2.2} />
          <div className="body">
            <b>Elegiste grupo en todas las materias del nivel {estado.nivel}</b>
            <p>
              Revisa tu horario abajo y, si está bien, presiona <b>Exportar horario</b>.
            </p>
          </div>
        </div>
      )}
      <div className="mat-list">
        {mats.map((m) => {
          const id = estado.seleccion[m.id];
          return (
            <article key={m.id} className={`mat ${id ? "has" : ""}`}>
              <div className="row between">
                <span className="code num">{m.codigo}</span>
                {id ? (
                  <span className="badge b-ok">
                    <Icono nombre="check" tam={12} grosor={3} color="#1B7A3A" /> {id}
                  </span>
                ) : (
                  <span className="badge b-neutral">
                    {m.grupos.length} {m.grupos.length === 1 ? "grupo" : "grupos"}
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: 16 }}>{m.nombre}</h3>
              <button
                className={`btn ${id ? "btn-secondary" : "btn-primary"}`}
                data-materia={m.id}
                onClick={() => {
                  actualizar((s) => {
                    s.materiaAbierta = m.id;
                    s.aviso = null;
                  });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                {id ? "Cambiar grupo" : "Ver grupos"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
