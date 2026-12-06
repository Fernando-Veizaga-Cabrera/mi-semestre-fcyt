// Pantalla de resultados de búsqueda con filtros, orden y sugerencias
import { useState } from "react";
import { useEstado } from "../../../shared/context/EstadoContext";
import { filtrosBusquedaIniciales } from "../../../shared/context/estadoInicial";
import { EstadoVacio, Resaltado } from "../../../shared/ui/components/EstadoVacio";
import { Icono } from "../../../shared/ui/components/Icono";
import { Migas } from "../../../shared/ui/components/Migas";
import { materiasDe } from "../../../shared/utils/horario";
import { GESTION, nombreCarrera } from "../../../shared/data/datos";
import {
  buscarCoincidencias,
  esBusquedaInvalida,
  partirCoincidencia,
  sugerirCorreccion,
} from "../../../shared/utils/texto";
import { usePlanificar } from "../../planificar-semestre/usePlanificar";
import { useBusqueda } from "../useBusqueda";

type Grupo = "tipo" | "nivel" | "turno";
const OPCIONES: Record<Grupo, string[]> = {
  tipo: ["Materias", "Docentes"],
  nivel: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  turno: ["Mañana", "Tarde", "Noche"],
};
const TITULOS: Record<Grupo, string> = { tipo: "Tipo", nivel: "Nivel", turno: "Turno" };

export function ResultadosBusqueda() {
  const { estado, actualizar, irA } = useEstado();
  const { abrirMateria } = usePlanificar();
  const lanzarBusqueda = useBusqueda();
  const B = estado.busqueda;
  const [texto, setTexto] = useState(B.q);
  const [temblar, setTemblar] = useState(false);
  const invalida = esBusquedaInvalida(B.q);

  const res = buscarCoincidencias(B.q)
    .filter((x) => B.tipo[x.tipo] && B.nivel[x.nivel] !== false && x.turnos.some((t) => B.turno[t] !== false))
    .sort((a, b) =>
      B.orden === "az" ? a.titulo.localeCompare(b.titulo) : b.tipo.localeCompare(a.tipo) || a.titulo.localeCompare(b.titulo),
    );
  const sugerencia = B.q && !res.length ? sugerirCorreccion(B.q) : null;

  // solo se muestran como chips los filtros que el estudiante cambió
  const chips: { grupo: Grupo; valor: string; texto: string }[] = [];
  (Object.keys(OPCIONES) as Grupo[]).forEach((g) => {
    const marcados = OPCIONES[g].filter((o) => B[g][o] !== false);
    if (marcados.length < OPCIONES[g].length)
      marcados.forEach((o) => chips.push({ grupo: g, valor: o, texto: g === "nivel" ? "Nivel " + o : o }));
  });

  const limpiarFiltros = () =>
    actualizar((s) => {
      Object.assign(s.busqueda, filtrosBusquedaIniciales());
    });
  const buscar = (q: string) => {
    setTexto(q);
    lanzarBusqueda(q);
  };

  return (
    <>
      <Migas partes={B.q ? [{ texto: "Buscar", href: "#buscar" }, { texto: `Resultados para “${B.q}”` }] : [{ texto: "Buscar" }]} />
      <div className="page-head">
        <div>
          <h1>{B.q ? `Resultados para “${B.q}”` : "Buscar"}</h1>
          <p className="muted">Busca materias y docentes de la gestión {GESTION}</p>
        </div>
      </div>
      <div className="card pad" style={{ marginBottom: 16 }}>
        <form
          className="row"
          style={{ gap: 10 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (esBusquedaInvalida(texto)) {
              setTemblar(true);
              setTimeout(() => setTemblar(false), 400);
            }
            lanzarBusqueda(texto);
          }}
        >
          <div className="with-icon" style={{ flex: "1 1 260px" }}>
            <Icono nombre="search" tam={16} grosor={2.2} />
            <input
              id="bq"
              className={`input ${invalida ? "is-invalid" : ""} ${temblar ? "shake" : ""}`}
              placeholder="Escribe el nombre o código de una materia, o el apellido de un docente"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              aria-describedby="bq-h"
            />
          </div>
          <button className="btn btn-primary">Buscar</button>
        </form>
        {invalida ? (
          <p className="help err" id="bq-h" style={{ margin: "8px 0 0" }}>
            <Icono nombre="err" tam={14} /> Escribe al menos una letra o número. Por ejemplo: “Cálculo” o “2008054”.
          </p>
        ) : (
          <p className="help" id="bq-h" style={{ margin: "8px 0 0" }}>
            Puedes escribir sin tildes: “calculo” también encuentra “Cálculo I”.
          </p>
        )}
      </div>

      {!B.q ? (
        <div className="card pad">
          <h3 style={{ marginBottom: 10 }}>Búsquedas recientes</h3>
          <div className="chips">
            {estado.recientes.map((r) => (
              <button key={r} className="chip" onClick={() => buscar(r)}>
                ↺ {r}
              </button>
            ))}
          </div>
          <h3 style={{ margin: "18px 0 10px" }}>Sugerencias del nivel {estado.nivel || "A"} de {nombreCarrera(estado.carrera || "sistemas")}</h3>
          <div className="chips">
            {materiasDe(estado.carrera || "sistemas", estado.nivel || "A").map((m) => (
              <button key={m.id} className="chip" onClick={() => buscar(m.nombre)}>
                {m.nombre} · {m.codigo}
              </button>
            ))}
          </div>
        </div>
      ) : invalida ? null : (
        <div className="grid-plan" style={{ gridTemplateColumns: "260px minmax(0,1fr)" }}>
          <aside className="card pad stack" aria-label="Filtros">
            <div className="row between">
              <h3>Filtros</h3>
              <button className="btn btn-ghost btn-sm" onClick={limpiarFiltros}>
                Limpiar filtros
              </button>
            </div>
            {(Object.keys(OPCIONES) as Grupo[]).map((g) => (
              <fieldset key={g} style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="label" style={{ marginBottom: 8 }}>
                  {TITULOS[g]}
                </legend>
                <div className="stack" style={{ gap: 8 }}>
                  {OPCIONES[g].map((o) => (
                    <label key={o} className="row" style={{ gap: 10, fontSize: 14, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        style={{ width: 18, height: 18, accentColor: "var(--accent)" }}
                        data-filtro={g + "-" + o}
                        checked={B[g][o] !== false}
                        onChange={(e) => actualizar((s) => void (s.busqueda[g][o] = e.target.checked))}
                      />
                      {g === "nivel" ? "Nivel " + o : o}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </aside>
          <section className="stack" style={{ minWidth: 0 }}>
            <div className="row between">
              <div className="chips" aria-label="Filtros activos">
                {chips.map((c) => (
                  <button
                    key={c.grupo + c.valor}
                    className="chip"
                    aria-label={`Quitar filtro ${c.texto}`}
                    onClick={() => actualizar((s) => void (s.busqueda[c.grupo][c.valor] = false))}
                  >
                    {c.texto} <span className="x" aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
              <div className="row">
                <label htmlFor="bord" className="small" style={{ fontWeight: 600 }}>
                  Ordenar por
                </label>
                <select
                  id="bord"
                  className="select"
                  style={{ width: "auto", height: 36 }}
                  value={B.orden}
                  onChange={(e) => actualizar((s) => void (s.busqueda.orden = e.target.value as "az" | "tipo"))}
                >
                  <option value="az">Nombre (A-Z)</option>
                  <option value="tipo">Tipo</option>
                </select>
              </div>
            </div>
            <p style={{ margin: 0, fontWeight: 600 }} aria-live="polite" id="cantidad-resultados">
              {B.cargando ? "Buscando…" : `${res.length} ${res.length === 1 ? "resultado" : "resultados"}`}
            </p>
            {B.cargando ? (
              [0, 1, 2].map((i) => <div key={i} className="sk" style={{ height: 88 }} />)
            ) : res.length ? (
              res.map((x) => (
                <article key={x.tipo + (x.materia || x.docente)} className="card pad row" style={{ gap: 16 }}>
                  <span className={`badge ${x.tipo === "Materias" ? "b-info" : "b-neutral"}`}>
                    {x.tipo === "Materias" ? "MATERIA" : "DOCENTE"}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontSize: 17 }}>
                      <Resaltado partes={partirCoincidencia(x.titulo, B.q)} simple={x.titulo} />
                      {x.codigo && <span className="muted small num"> · {x.codigo}</span>}
                    </h3>
                    <p className="small muted" style={{ margin: "2px 0 0" }}>
                      {x.sub}
                    </p>
                  </div>
                  {x.materia ? (
                    <button className="btn btn-secondary" data-materia={x.materia} onClick={() => abrirMateria(x.materia!)}>
                      Ver grupos
                    </button>
                  ) : (
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        actualizar((s) => void (s.docentes.seleccion = x.docente!));
                        irA("docentes");
                      }}
                    >
                      Ver ficha
                    </button>
                  )}
                </article>
              ))
            ) : (
              <EstadoVacio
                enTarjeta
                icono="search"
                titulo={`No encontramos resultados para “${B.q}”`}
                acciones={
                  <div className="row" style={{ justifyContent: "center" }}>
                    <button className="btn btn-secondary" onClick={limpiarFiltros}>
                      Limpiar filtros
                    </button>
                    <button className="btn btn-primary" onClick={() => buscar("")}>
                      Ver sugerencias
                    </button>
                  </div>
                }
              >
                {sugerencia && (
                  <>
                    ¿Quisiste decir{" "}
                    <button className="lnk" onClick={() => buscar(sugerencia.titulo)}>
                      {sugerencia.titulo}
                    </button>
                    ?{" "}
                  </>
                )}
                Revisa cómo está escrita la palabra, busca por el código de la materia o quita algunos filtros.
              </EstadoVacio>
            )}
          </section>
        </div>
      )}
    </>
  );
}
