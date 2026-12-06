// Forma del estado global del prototipo y sus valores al entrar
import type { Cruce, Seccion } from "../types";

export interface AvisoCruce {
  materia: string; // id de la materia que se quiso agregar
  grupo: string;
  cr: Cruce;
}

export interface Estado {
  // menú: solo queda marcado el botón que el estudiante presionó
  navMarcado: Seccion | null;

  // Planificar semestre
  carrera: string; // id de la carrera, por ejemplo "sistemas"
  nivel: string;
  listo: boolean; // ya presionó "Ver materias"
  cargando: boolean;
  materiaAbierta: string | null;
  pendiente: string | null; // materia que quiso abrir antes de elegir su carrera
  filtroMaterias: string; // campo "Buscar materia de tu nivel"
  seleccion: Record<string, string>; // id de la materia -> grupo
  aviso: AvisoCruce | null;
  confirmarQuitar: string | null;
  vistaPlan: "" | "lista" | "semana"; // "" = ninguna pestaña marcada (se ve la semana)
  dia: number | null; // día elegido en el celular (null = ninguno marcado)
  exportacion: {
    abierta: boolean; // ya abrió la ventana de exportar (paso 3)
    ventana: boolean;
    fase: "elegir" | "cargando" | "error" | "listo";
    fmt: "png" | "pdf";
    pct: number;
  };

  oferta: { carrera: string; nivel: string; q: string; abiertas: string[]; orden: "az" | "gr" };
  horarios: { carrera: string; nivel: string; turno: string; q: string; tab: "" | "lista" | "semana"; cargando: boolean };
  docentes: { q: string; seleccion: string | null };
  busqueda: {
    q: string;
    tipo: Record<string, boolean>;
    nivel: Record<string, boolean>;
    turno: Record<string, boolean>;
    orden: "az" | "tipo";
    cargando: boolean;
  };
  recientes: string[];
}

export const filtrosBusquedaIniciales = () => ({
  tipo: { Materias: true, Docentes: true },
  nivel: { A: true, B: true, C: true, D: true, E: true, F: true, G: true, H: true, I: true, J: true },
  turno: { Mañana: true, Tarde: true, Noche: true },
});

export const estadoInicial: Estado = {
  navMarcado: null,
  carrera: "",
  nivel: "",
  listo: false,
  cargando: false,
  materiaAbierta: null,
  pendiente: null,
  filtroMaterias: "",
  seleccion: {},
  aviso: null,
  confirmarQuitar: null,
  vistaPlan: "",
  dia: null,
  exportacion: { abierta: false, ventana: false, fase: "elegir", fmt: "png", pct: 0 },
  oferta: { carrera: "", nivel: "", q: "", abiertas: [], orden: "az" },
  horarios: { carrera: "", nivel: "", turno: "", q: "", tab: "", cargando: false },
  docentes: { q: "", seleccion: null },
  busqueda: { q: "", ...filtrosBusquedaIniciales(), orden: "az", cargando: false },
  recientes: ["Cálculo I", "Base de Datos"],
};

// Al pasar de una pantalla a otra, los botones de filtro vuelven a quedar sin marcar.
// No se borra lo que el estudiante armó en Planificar semestre (carrera, nivel y grupos).
export function desmarcarBotones(s: Estado) {
  s.vistaPlan = "";
  s.dia = null;
  s.oferta.nivel = "";
  s.oferta.abiertas = [];
  s.horarios.nivel = "";
  s.horarios.turno = "";
  s.horarios.tab = "";
}
