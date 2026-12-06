// Buscador de la cabecera con búsquedas recientes, sugerencias y autocompletado
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useEstado } from "../../../shared/context/EstadoContext";
import { Icono } from "../../../shared/ui/components/Icono";
import { materiasDe } from "../../../shared/utils/horario";
import { buscarCoincidencias, esBusquedaInvalida, partirCoincidencia, sugerirCorreccion } from "../../../shared/utils/texto";
import { usePlanificar } from "../../planificar-semestre/usePlanificar";
import { useBusqueda } from "../useBusqueda";

function Marcado({ texto, q }: { texto: string; q: string }) {
  const p = partirCoincidencia(texto, q);
  if (!p) return <>{texto}</>;
  return (
    <>
      {p[0]}
      <mark>{p[1]}</mark>
      {p[2]}
    </>
  );
}

interface Opcion {
  clave: string;
  hacer: () => void;
}

export function BuscadorGlobal() {
  const { estado, actualizar, irA } = useEstado();
  const { abrirMateria } = usePlanificar();
  const lanzarBusqueda = useBusqueda();
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState(false);
  const [teclado, setTeclado] = useState(-1);
  const caja = useRef<HTMLDivElement>(null);

  // se cierra al hacer clic fuera
  useEffect(() => {
    const fuera = (e: MouseEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("click", fuera);
    return () => document.removeEventListener("click", fuera);
  }, []);

  const cerrar = () => {
    setAbierto(false);
    setTeclado(-1);
  };
  const buscar = (texto: string) => {
    setQ(texto);
    cerrar();
    lanzarBusqueda(texto);
  };
  const irAMateria = (codigo: string) => {
    setQ("");
    cerrar();
    abrirMateria(codigo);
  };
  const irADocente = (clave: string) => {
    setQ("");
    cerrar();
    actualizar((s) => void (s.docentes.seleccion = clave));
    irA("docentes");
  };

  // armamos las opciones según lo escrito
  const opciones: Opcion[] = [];
  let contenido;
  const limpio = q.trim();
  if (!limpio) {
    const sugeridas = materiasDe(estado.carrera || "sistemas", estado.nivel || "A").slice(0, 3);
    estado.recientes.forEach((r) => opciones.push({ clave: "r" + r, hacer: () => buscar(r) }));
    sugeridas.forEach((m) => opciones.push({ clave: "m" + m.id, hacer: () => irAMateria(m.id) }));
    let i = 0;
    contenido = (
      <>
        <h4>Búsquedas recientes</h4>
        {estado.recientes.map((r) => (
          <button key={r} role="option" className={teclado === i++ ? "kb" : ""} onClick={() => buscar(r)}>
            <span aria-hidden="true">↺</span>
            {r}
          </button>
        ))}
        <h4>{estado.carrera ? "Sugerencias de tu nivel" : "Sugerencias"}</h4>
        {sugeridas.map((m) => (
          <button key={m.id} role="option" className={teclado === i++ ? "kb" : ""} onClick={() => irAMateria(m.id)}>
            {m.nombre}
            <span className="meta">{m.codigo}</span>
          </button>
        ))}
        <div className="hint">Puedes buscar por nombre, código o apellido del docente.</div>
      </>
    );
  } else if (esBusquedaInvalida(q)) {
    contenido = (
      <div className="err">
        <Icono nombre="err" tam={16} />
        <span>Escribe al menos una letra o número para buscar.</span>
      </div>
    );
  } else if (limpio.length < 2) {
    contenido = <div className="hint">Sigue escribiendo…</div>;
  } else {
    const r = buscarCoincidencias(q);
    const mats = r.filter((x) => x.tipo === "Materias").slice(0, 4);
    const docs = r.filter((x) => x.tipo === "Docentes").slice(0, 3);
    if (!r.length) {
      const s = sugerirCorreccion(q);
      if (s) opciones.push({ clave: "s", hacer: () => buscar(s.titulo) });
      contenido = (
        <>
          <div className="hint">Sin coincidencias para “{q}”.</div>
          {s && (
            <button role="option" className={teclado === 0 ? "kb" : ""} onClick={() => buscar(s.titulo)}>
              <span>
                ¿Quisiste decir <b>{s.titulo}</b>?
              </span>
            </button>
          )}
        </>
      );
    } else {
      mats.forEach((x) => opciones.push({ clave: "m" + x.materia, hacer: () => irAMateria(x.materia!) }));
      docs.forEach((x) => opciones.push({ clave: "d" + x.docente, hacer: () => irADocente(x.docente!) }));
      opciones.push({ clave: "todos", hacer: () => buscar(q) });
      let i = 0;
      contenido = (
        <>
          {mats.length > 0 && <h4>Materias</h4>}
          {mats.map((x) => (
            <button key={x.materia} role="option" className={teclado === i++ ? "kb" : ""} onClick={() => irAMateria(x.materia!)}>
              <span>
                <Marcado texto={x.titulo} q={q} />
              </span>
              <span className="meta">{x.sub.split(" · ").slice(0, 3).join(" · ")}</span>
            </button>
          ))}
          {docs.length > 0 && <h4>Docentes</h4>}
          {docs.map((x) => (
            <button key={x.docente} role="option" className={teclado === i++ ? "kb" : ""} onClick={() => irADocente(x.docente!)}>
              <span>
                <Marcado texto={x.titulo} q={q} />
              </span>
            </button>
          ))}
          <button className={`all ${teclado === i ? "kb" : ""}`} role="option" onClick={() => buscar(q)}>
            Ver todos los resultados de “{q}” ({r.length})
          </button>
        </>
      );
    }
  }

  const alPresionarTecla = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!opciones.length) return;
      setAbierto(true);
      setTeclado((t) => (t + (e.key === "ArrowDown" ? 1 : -1) + opciones.length) % opciones.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (teclado >= 0 && opciones[teclado]) opciones[teclado].hacer();
      else buscar(q);
    } else if (e.key === "Escape") {
      cerrar();
      e.currentTarget.blur();
    }
  };

  return (
    <div className="gsearch" id="gsearch" ref={caja}>
      <label className="sr" htmlFor="q">
        Buscar materia, código o docente
      </label>
      <input
        id="q"
        type="search"
        autoComplete="off"
        placeholder="Buscar materia, código o docente"
        aria-autocomplete="list"
        aria-controls="dd"
        value={q}
        onFocus={() => setAbierto(true)}
        onChange={(e) => {
          setQ(e.target.value);
          setTeclado(-1);
          setAbierto(true);
        }}
        onKeyDown={alPresionarTecla}
      />
      <Icono nombre="search" tam={16} grosor={2.2} />
      <div id="dd" className="dd" role="listbox" hidden={!abierto}>
        {contenido}
      </div>
    </div>
  );
}
