// Horarios de clases de la gestión 2/2026 (FCyT - UMSS) de once carreras:
// Ingeniería de Sistemas, Eléctrica, Electromecánica, Química, de Alimentos, Civil, Electrónica,
// Industrial, Mecánica, en Biotecnología y Licenciatura en Biología.
// Los datos salen de los horarios publicados por el CPD de la facultad y están en horarios-2-2026.json.
// En cada materia: teoría (T), auxiliatura o práctica (A) y, en Física, los grupos de laboratorio
// van como una materia aparte "(laboratorio)" porque se eligen por separado.
import crudo from "./horarios-2-2026.json";
import type { Carrera, Materia, TipoClase } from "../types";

interface DatosJson {
  gestion: string;
  actualizado: string;
  docentes: Record<string, string>;
  carreras: {
    id: string;
    nombre: string;
    niveles: string[];
    materias: (Omit<Materia, "carrera" | "grupos"> & {
      grupos: { id: string; sesiones: { d: number; i: string; f: string; a: string; doc: string; t: string }[] }[];
    })[];
  }[];
}

const datos = crudo as DatosJson;

export const GESTION = datos.gestion;
export const ACTUALIZADO = datos.actualizado;

export const DIAS = ["LU", "MA", "MI", "JU", "VI", "SA"];
export const NOMBRES_DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// Franjas de 1 h 30 min de la facultad. Se usan como filas de la vista Semana.
export const FRANJAS: [string, string][] = [
  ["06:45", "08:15"],
  ["08:15", "09:45"],
  ["09:45", "11:15"],
  ["11:15", "12:45"],
  ["12:45", "14:15"],
  ["14:15", "15:45"],
  ["15:45", "17:15"],
  ["17:15", "18:45"],
  ["18:45", "20:15"],
  ["20:15", "21:45"],
];

export const TIPOS: Record<TipoClase, string> = { T: "Teoría", A: "Auxiliatura", L: "Laboratorio" };

// clave del docente -> nombre
export const DOCENTES: Record<string, string> = datos.docentes;

export const CARRERAS: Carrera[] = datos.carreras.map((c) => ({
  id: c.id,
  nombre: c.nombre,
  niveles: c.niveles,
  materias: c.materias.map((m) => ({
    ...m,
    carrera: c.id,
    grupos: m.grupos.map((g) => ({
      id: g.id,
      sesiones: g.sesiones.map((s) => ({ ...s, t: s.t as TipoClase })),
    })),
  })),
}));

// Todas las materias de todas las carreras en una sola lista
export const MATERIAS: Materia[] = CARRERAS.flatMap((c) => c.materias);

export const buscarCarrera = (id: string) => CARRERAS.find((c) => c.id === id);
export const nombreCarrera = (id: string) => buscarCarrera(id)?.nombre ?? "";
export const nombreDocente = (clave: string) => (clave && DOCENTES[clave]) || "Por designar";
