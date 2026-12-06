// Tipos que se usan en todo el prototipo

// Tipo de clase: T = teoría, A = auxiliatura (práctica con auxiliar), L = laboratorio
export type TipoClase = "T" | "A" | "L";

// Una clase de la semana. Ejemplo: lunes de 06:45 a 08:15 en el aula 607
export interface Sesion {
  d: number; // día: 0 = lunes ... 5 = sábado
  i: string; // hora de inicio, "06:45"
  f: string; // hora de fin, "08:15"
  a: string; // aula
  doc: string; // clave del docente ("" si está por designar)
  t: TipoClase;
}

export interface Grupo {
  id: string;
  sesiones: Sesion[];
}

export interface Materia {
  id: string; // único: carrera + código (+ "-lab" si es laboratorio)
  codigo: string;
  nombre: string;
  nivel: string;
  carrera: string; // id de la carrera
  grupos: Grupo[];
}

export interface Carrera {
  id: string;
  nombre: string;
  niveles: string[];
  materias: Materia[];
}

// Una materia con uno de sus grupos (se usa en tablas y en la semana)
export interface MateriaConGrupo {
  m: Materia;
  grupo: Grupo;
}

export interface Cruce {
  mat: Materia; // materia del horario con la que choca
  sesion: Sesion; // clase de esa materia que choca
}

export type Seccion = "planificar" | "oferta" | "horarios" | "docentes" | "buscar";

export type Turno = "Mañana" | "Tarde" | "Noche";

export interface ResultadoBusqueda {
  tipo: "Materias" | "Docentes";
  titulo: string;
  sub: string;
  materia?: string; // id de la materia
  codigo?: string;
  docente?: string;
  nivel: string;
  turnos: Turno[];
}
