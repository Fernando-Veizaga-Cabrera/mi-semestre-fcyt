// Oferta académica: todas las materias y grupos habilitados en la gestión
import { CARRERAS, GESTION, buscarCarrera } from "../../../shared/data/datos";
import { useEstado } from "../../../shared/context/EstadoContext";
import { EstadoVacio } from "../../../shared/ui/components/EstadoVacio";
import { Icono } from "../../../shared/ui/components/Icono";
import { Migas } from "../../../shared/ui/components/Migas";
import { materiasDe } from "../../../shared/utils/horario";
import { contiene } from "../../../shared/utils/texto";
import { AcordeonMateria } from "../components/AcordeonMateria";

export function OfertaAcademica() {
  const { estado, actualizar } = useEstado();
  const of = estado.oferta;
  const carrera = of.carrera || estado.carrera || CARRERAS[0].id;
  const niveles = buscarCarrera(carrera)?.niveles ?? [];
  // sin nivel marcado (o con "Todos") se ven las materias de todos los niveles
  const todosLosNiveles = !of.nivel || of.nivel === "Todos";

  const mats = materiasDe(carrera, todosLosNiveles ? "" : of.nivel)
    .filter((m) => !of.q || contiene(m.nombre + " " + m.codigo, of.q))
    .sort(
      (a, b) =>
        (todosLosNiveles ? a.nivel.localeCompare(b.nivel) : 0) ||
        (of.orden === "az" ? a.nombre.localeCompare(b.nombre) : b.grupos.length - a.grupos.length),
    );

  return (
    <>
      <Migas partes={[{ texto: "Oferta académica" }]} />
      <div className="page-head">
        <div>
          <h1>Oferta académica</h1>
          <p className="muted">Gestión {GESTION} · materias y grupos habilitados por nivel · {mats.length} materias</p>
        </div>
      </div>
      <div className="card pad" style={{ marginBottom: 16 }}>
        <div className="row" style={{ alignItems: "flex-start", gap: 16 }}>
          <div className="field" style={{ flex: "1 1 220px" }}>
            <label htmlFor="of-car">Carrera</label>
            <select
              id="of-car"
              className="select"
              value={carrera}
              onChange={(e) =>
                actualizar((s) => {
                  s.oferta.carrera = e.target.value;
                  s.oferta.abiertas = [];
                })
              }
            >
              {CARRERAS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <span style={{ fontSize: 13, fontWeight: 600 }} id="of-nv">
              Nivel
            </span>
            <div className="seg" role="group" aria-labelledby="of-nv">
              {[...niveles, "Todos"].map((l) => (
                <button key={l} aria-pressed={of.nivel === l} onClick={() => actualizar((s) => void (s.oferta.nivel = l))}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="field" style={{ flex: "2 1 260px" }}>
            <label htmlFor="of-q">Buscar en la oferta</label>
            <div className="with-icon">
              <Icono nombre="search" tam={16} grosor={2.2} />
              <input
                id="of-q"
                className="input"
                placeholder="Nombre o código de la materia"
                value={of.q}
                onChange={(e) => actualizar((s) => void (s.oferta.q = e.target.value))}
              />
            </div>
          </div>
          <div className="field" style={{ flex: "1 1 180px" }}>
            <label htmlFor="of-ord">Ordenar por</label>
            <select
              id="of-ord"
              className="select"
              value={of.orden}
              onChange={(e) => actualizar((s) => void (s.oferta.orden = e.target.value as "az" | "gr"))}
            >
              <option value="az">Nombre (A-Z)</option>
              <option value="gr">Más grupos</option>
            </select>
          </div>
        </div>
      </div>

      <div id="of-list">
        {mats.length ? (
          mats.map((m) => <AcordeonMateria key={m.id} m={m} />)
        ) : of.q ? (
          <EstadoVacio
            enTarjeta
            icono="search"
            titulo={`No hay materias que coincidan con “${of.q}”`}
            acciones={
              <button className="btn btn-secondary" onClick={() => actualizar((s) => void (s.oferta.q = ""))}>
                Borrar búsqueda
              </button>
            }
          >
            Revisa cómo está escrito, busca por el código de la materia o prueba con otro nivel.
          </EstadoVacio>
        ) : (
          <EstadoVacio enTarjeta icono="info" titulo={`No hay materias habilitadas para el nivel ${of.nivel}`}>
            Prueba con otro nivel.
          </EstadoVacio>
        )}
      </div>
    </>
  );
}
