import type { ClassSession, Weekday } from "@/shared/types/academic";
import type { Turn } from "@/shared/types/schedule";

export const dayLabels: Record<Weekday, string> = {
  LU: "Lun",
  MA: "Mar",
  MI: "Mié",
  JU: "Jue",
  VI: "Vie",
  SA: "Sáb",
};

export const fullDayLabels: Record<Weekday, string> = {
  LU: "Lunes",
  MA: "Martes",
  MI: "Miércoles",
  JU: "Jueves",
  VI: "Viernes",
  SA: "Sábado",
};

export const dayOrder: Record<Weekday, number> = {
  LU: 0,
  MA: 1,
  MI: 2,
  JU: 3,
  VI: 4,
  SA: 5,
};

export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export const getTurn = (start: string): Turn => {
  const total = toMinutes(start);

  if (total < 12 * 60 + 45) return "Mañana";
  if (total < 17 * 60 + 15) return "Tarde";
  return "Noche";
};

export const formatSessions = (sessions: ClassSession[]) =>
  sessions
    .map(
      (session) =>
        `${dayLabels[session.day]} ${session.start}–${session.end}`,
    )
    .join(" · ");
