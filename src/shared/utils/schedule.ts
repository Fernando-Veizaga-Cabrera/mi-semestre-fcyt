import type { ClassSession, Weekday } from '@/shared/types/academic';
import type { Turn } from '@/shared/types/schedule';

export const classStarts = [
  '06:45',
  '08:15',
  '09:45',
  '11:15',
  '12:45',
  '14:15',
  '15:45',
  '17:15',
  '18:45',
  '20:15',
];

export const fullDayLabels: Record<Weekday, string> = {
  LU: 'Lunes',
  MA: 'Martes',
  MI: 'Miércoles',
  JU: 'Jueves',
  VI: 'Viernes',
  SA: 'Sábado',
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
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const getTurn = (start: string): Turn => {
  const total = toMinutes(start);

  if (total < 12 * 60 + 45) return 'Mañana';
  if (total < 17 * 60 + 15) return 'Tarde';
  return 'Noche';
};

export const formatRooms = (sessions: ClassSession[]) =>
  [...new Set(sessions.map((session) => session.room))].join(', ');

export const formatSessions = (sessions: ClassSession[]) => {
  const groups = new Map<string, Set<Weekday>>();

  for (const session of sessions) {
    const time = `${session.start}–${session.end}`;
    const days = groups.get(time) ?? new Set<Weekday>();
    days.add(session.day);
    groups.set(time, days);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => toMinutes(a.split('–')[0]) - toMinutes(b.split('–')[0]))
    .map(
      ([time, days]) =>
        `${[...days]
          .sort((a, b) => dayOrder[a] - dayOrder[b])
          .join(' · ')} ${time}`
    )
    .join(' · ');
};
