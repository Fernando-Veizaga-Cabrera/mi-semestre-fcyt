export type CareerId = "sistemas" | "informatica";

export type Level = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J";

export type Weekday = "LU" | "MA" | "MI" | "JU" | "VI" | "SA";

export interface Career {
  id: CareerId;
  name: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  careerId: CareerId;
  level: Level;
}

export interface Teacher {
  id: string;
  name: string;
}

export interface ClassSession {
  id: string;
  groupId: string;
  day: Weekday;
  start: string;
  end: string;
  room: string;
}

export interface CourseGroup {
  id: string;
  subjectId: string;
  code: string;
  teacherId: string;
  sessions: ClassSession[];
}
