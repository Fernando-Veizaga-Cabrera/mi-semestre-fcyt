import { getTeacher } from "@/shared/services/academic";
import type { ScheduleItem } from "@/shared/types/schedule";
import { dayOrder, fullDayLabels, toMinutes } from "@/shared/utils/schedule";

export const ScheduleList = ({ items }: { items: ScheduleItem[] }) => {
  const rows = items
    .flatMap((item) =>
      item.group.sessions.map((session) => ({ item, session })),
    )
    .sort(
      (a, b) =>
        dayOrder[a.session.day] - dayOrder[b.session.day] ||
        toMinutes(a.session.start) - toMinutes(b.session.start),
    );

  if (!rows.length) {
    return null;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border-soft bg-card">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-muted text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-2.5 font-semibold">Día</th>
            <th className="px-4 py-2.5 font-semibold">Hora</th>
            <th className="px-4 py-2.5 font-semibold">Materia</th>
            <th className="px-4 py-2.5 font-semibold">Grupo</th>
            <th className="px-4 py-2.5 font-semibold">Docente</th>
            <th className="px-4 py-2.5 font-semibold">Aula</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ item, session }) => (
            <tr
              key={session.id}
              className="border-b border-border last:border-0 hover:bg-muted/40"
            >
              <td className="px-4 py-3">{fullDayLabels[session.day]}</td>
              <td className="px-4 py-3 tabular-nums text-muted-foreground">
                {session.start}–{session.end}
              </td>
              <td className="px-4 py-3 font-medium">
                {item.subject.name}
              </td>
              <td className="px-4 py-3">{item.group.code}</td>
              <td className="px-4 py-3">
                {getTeacher(item.group.teacherId)?.name ?? "—"}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {session.room}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
