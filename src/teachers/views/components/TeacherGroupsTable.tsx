import { getCareer } from '@/shared/services/academic';
import type { ScheduleItem } from '@/shared/types/schedule';
import { formatSessions } from '@/shared/utils/schedule';

const sortItems = (items: ScheduleItem[]) =>
  [...items].sort((a, b) => {
    const bySubject = a.subject.name.localeCompare(b.subject.name, 'es');

    if (bySubject) {
      return bySubject;
    }

    const byCareer = a.subject.careerId.localeCompare(b.subject.careerId);

    if (byCareer) {
      return byCareer;
    }

    return a.group.code.localeCompare(b.group.code, undefined, {
      numeric: true,
    });
  });

export const TeacherGroupsTable = ({ items }: { items: ScheduleItem[] }) => {
  if (!items.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Este docente no tiene grupos asignados.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-sm border border-border-soft">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-muted text-xs tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-2.5 font-semibold">Materia</th>
            <th className="px-4 py-2.5 font-semibold">Carrera</th>
            <th className="px-4 py-2.5 font-semibold">Grupo</th>
            <th className="px-4 py-2.5 font-semibold">Días y hora</th>
            <th className="px-4 py-2.5 font-semibold">Aula</th>
          </tr>
        </thead>
        <tbody>
          {sortItems(items).map(({ subject, group }) => {
            const rooms = [
              ...new Set(group.sessions.map((session) => session.room)),
            ].join(', ');

            return (
              <tr
                key={group.id}
                className="border-b border-border last:border-0 hover:bg-muted/40"
              >
                <td className="px-4 py-3">
                  <span className="font-medium">{subject.name}</span>{' '}
                  <span className="text-muted-foreground tabular-nums">
                    · {subject.code}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {getCareer(subject.careerId)?.name ?? '—'}
                </td>
                <td className="px-4 py-3">{group.code}</td>
                <td className="px-4 py-3 text-muted-foreground tabular-nums">
                  {formatSessions(group.sessions)}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{rooms}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
