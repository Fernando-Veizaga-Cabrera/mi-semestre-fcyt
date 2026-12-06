// Funciones para trabajar con materias, grupos y cruces de horario
import { DIAS, FRANJAS, MATERIAS } from "../data/datos";
import type { Cruce, Grupo, Materia, MateriaConGrupo, Sesion, Turno } from "../types";

// "08:15" -> 495 minutos desde la medianoche
export const minutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

export const buscarMateria = (id: string): Materia => MATERIAS.find((m) => m.id === id)!;

export const buscarGrupo = (idMateria: string, idGrupo: string): Grupo =>
  buscarMateria(idMateria).grupos.find((g) => g.id === idGrupo)!;

// Clases principales del grupo (sin la auxiliatura)
const principales = (g: Grupo) => {
  const p = g.sesiones.filter((s) => s.t !== "A");
  return p.length ? p : g.sesiones;
};

// Docente que dicta la teoría (o el laboratorio)
export function docentePrincipal(g: Grupo): string {
  return principales(g).find((s) => s.doc)?.doc ?? "";
}

// Turno según la hora en que empieza la primera clase del grupo
export function obtenerTurno(g: Grupo): Turno {
  const inicio = Math.min(...principales(g).map((s) => minutos(s.i)));
  if (inicio < minutos("12:45")) return "Mañana";
  if (inicio < minutos("18:45")) return "Tarde";
  return "Noche";
}

export const textoSesion = (s: Sesion) => `${DIAS[s.d]} ${s.i}–${s.f}`;

// Resumen corto: "LU · JU 06:45–08:15 · SA 11:15–12:45" (sin la auxiliatura)
export function resumenHorario(g: Grupo): string {
  const porHora: Record<string, string[]> = {};
  principales(g)
    .slice()
    .sort((a, b) => a.d - b.d)
    .forEach((s) => (porHora[`${s.i}–${s.f}`] ||= []).push(DIAS[s.d]));
  return Object.entries(porHora)
    .map(([hora, dias]) => `${[...new Set(dias)].join(" · ")} ${hora}`)
    .join(" · ");
}

// Materias de una carrera (y, si se pasa, solo de un nivel)
export function materiasDe(carrera: string, nivel?: string): Materia[] {
  return MATERIAS.filter((m) => (!carrera || m.carrera === carrera) && (!nivel || m.nivel === nivel));
}

export const esDeLaCarrera = (m: Materia, carrera: string) => m.carrera === carrera;

// Dos clases se cruzan si son el mismo día y sus horas se pisan
export const seCruzan = (a: Sesion, b: Sesion) =>
  a.d === b.d && minutos(a.i) < minutos(b.f) && minutos(b.i) < minutos(a.f);

// Revisa si un grupo choca con lo que ya está en el horario
export function buscarCruce(seleccion: Record<string, string>, idMateria: string, grupo: Grupo): Cruce | null {
  for (const [otraMateria, otroGrupo] of Object.entries(seleccion)) {
    if (otraMateria === idMateria) continue;
    for (const s of buscarGrupo(otraMateria, otroGrupo).sesiones)
      if (grupo.sesiones.some((nueva) => seCruzan(nueva, s))) return { mat: buscarMateria(otraMateria), sesion: s };
  }
  return null;
}

// Grupos de una materia que entran sin cruces (se muestran en el aviso de cruce)
export function gruposSinCruce(seleccion: Record<string, string>, idMateria: string): Grupo[] {
  return buscarMateria(idMateria).grupos.filter((g) => !buscarCruce(seleccion, idMateria, g));
}

// Convierte la selección {materia: grupo} en una lista para las tablas
export const seleccionComoLista = (seleccion: Record<string, string>): MateriaConGrupo[] =>
  Object.entries(seleccion).map(([id, g]) => ({ m: buscarMateria(id), grupo: buscarGrupo(id, g) }));

// Filas de la vista Semana que ocupa una clase (una clase de 4 horas ocupa varias filas)
export const franjasDe = (s: Sesion) =>
  FRANJAS.map((f, i) => (minutos(s.i) < minutos(f[1]) && minutos(f[0]) < minutos(s.f) ? i : -1)).filter((i) => i >= 0);

// La clase empieza y termina justo en una franja (si no, se muestra su hora en el bloque)
export const encajaEnFranja = (s: Sesion) =>
  FRANJAS.some((f) => f[0] === s.i) && FRANJAS.some((f) => f[1] === s.f);
