// Funciones de texto y de búsqueda
import { DOCENTES, MATERIAS, nombreCarrera } from "../data/datos";
import type { ResultadoBusqueda } from "../types";
import { obtenerTurno } from "./horario";

// Quita tildes y pasa a minúsculas, así "calculo" encuentra "Cálculo I"
export const normalizarTexto = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const esBusquedaInvalida = (q: string) => q.trim().length > 0 && !/[a-záéíóúñ0-9]/i.test(q);

export const contiene = (texto: string, q: string) => normalizarTexto(texto).includes(normalizarTexto(q.trim()));

// Todas las materias y docentes en una sola lista para el buscador (se arma una sola vez)
let indice: ResultadoBusqueda[] | null = null;
export function indiceBusqueda(): ResultadoBusqueda[] {
  if (indice) return indice;
  const r: ResultadoBusqueda[] = [];
  MATERIAS.forEach((m) =>
    r.push({
      tipo: "Materias",
      titulo: m.nombre,
      sub: `${m.codigo} · ${nombreCarrera(m.carrera)} · Nivel ${m.nivel} · ${m.grupos.length} ${m.grupos.length === 1 ? "grupo" : "grupos"}`,
      materia: m.id,
      codigo: m.codigo,
      nivel: m.nivel,
      turnos: [...new Set(m.grupos.map((g) => obtenerTurno(g)))],
    }),
  );
  Object.entries(DOCENTES).forEach(([k, nombre]) => {
    const grupos = MATERIAS.flatMap((m) =>
      m.grupos.filter((g) => g.sesiones.some((s) => s.doc === k)).map((g) => ({ m, g })),
    );
    if (!grupos.length) return;
    const nombresMaterias = [...new Set(grupos.map((x) => x.m.nombre))];
    r.push({
      tipo: "Docentes",
      titulo: nombre,
      sub: `Dicta ${nombresMaterias.slice(0, 3).join(", ")}${nombresMaterias.length > 3 ? ` y ${nombresMaterias.length - 3} más` : ""}`,
      docente: k,
      nivel: grupos[0].m.nivel,
      turnos: [...new Set(grupos.map((x) => obtenerTurno(x.g)))],
    });
  });
  indice = r;
  return r;
}

export function buscarCoincidencias(q: string): ResultadoBusqueda[] {
  if (!normalizarTexto(q.trim())) return [];
  return indiceBusqueda().filter((x) => contiene(x.titulo + " " + (x.codigo || ""), q));
}

function distanciaLevenshtein(a: string, b: string) {
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let p = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = t;
    }
  }
  return d[b.length];
}

// Para el "¿Quisiste decir...?" cuando no hay resultados
export function sugerirCorreccion(q: string): ResultadoBusqueda | null {
  const n = normalizarTexto(q);
  let mejor: ResultadoBusqueda | null = null;
  let menor = 99;
  indiceBusqueda().forEach((x) => {
    const palabras = normalizarTexto(x.titulo).split(" ");
    const dist = Math.min(
      distanciaLevenshtein(n, normalizarTexto(x.titulo)),
      ...palabras.map((w) => distanciaLevenshtein(n, w)),
    );
    if (dist < menor) {
      menor = dist;
      mejor = x;
    }
  });
  return menor <= 3 ? mejor : null;
}

// Parte un texto en [antes, coincidencia, después] para resaltar lo que se buscó
export function partirCoincidencia(t: string, q: string): [string, string, string] | null {
  const limpio = q.trim();
  if (!limpio) return null;
  const i = normalizarTexto(t).indexOf(normalizarTexto(limpio));
  if (i < 0) return null;
  return [t.slice(0, i), t.slice(i, i + limpio.length), t.slice(i + limpio.length)];
}

// Contraste WCAG (se usa en la guía de componentes)
function luminancia(hex: string) {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function razonContraste(a: string, b: string) {
  const x = luminancia(a);
  const y = luminancia(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
