import { findConflict, type PlanSelection } from "@/shared/services/planning";
import type { CourseGroup, Subject } from "@/shared/types/academic";
import { formatSessions } from "@/shared/utils/schedule";
import { cn } from "@/shared/utils/utils";
import { Badge } from "@/shared/views/components/ui/badge";
import { Button } from "@/shared/views/components/ui/button";
import { TeacherHoverLink } from "@/shared/views/components/TeacherHoverLink";

export const GroupTable = ({
  subject,
  items,
  selection,
  conflictGroupId,
  onSelect,
}: {
  subject: Subject;
  items: CourseGroup[];
  selection: PlanSelection;
  conflictGroupId?: string;
  onSelect: (group: CourseGroup) => void;
}) => {
  const selectedGroupId = selection[subject.id];

  return (
    <div className="overflow-x-auto rounded-sm border border-border-soft">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Grupos de {subject.name}</caption>
        <thead>
          <tr className="border-b border-border bg-muted text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-2.5 font-semibold">Grupo</th>
            <th className="px-4 py-2.5 font-semibold">Docente</th>
            <th className="px-4 py-2.5 font-semibold">Días y hora</th>
            <th className="px-4 py-2.5 font-semibold">Aula</th>
            <th className="px-4 py-2.5 font-semibold">Estado</th>
            <th className="px-4 py-2.5 text-right font-semibold">Acción</th>
          </tr>
        </thead>
        <tbody>
          {items.map((group) => {
            const selected = selectedGroupId === group.id;
            const preview = conflictGroupId === group.id;
            const conflict = findConflict(
              { subject, group },
              selection,
              subject.id,
            );
            const rooms = [
              ...new Set(group.sessions.map((session) => session.room)),
            ].join(", ");

            return (
              <tr
                key={group.id}
                className={cn(
                  "border-b border-border last:border-0 hover:bg-muted/40",
                  selected && "bg-success-bg/40",
                  preview && !selected && "bg-warning-bg/60",
                )}
              >
                <td className="px-4 py-3 font-medium">{group.code}</td>
                <td className="px-4 py-3">
                  <TeacherHoverLink
                    teacherId={group.teacherId}
                    subjectName={subject.name}
                    group={group}
                  />
                </td>
                <td className="px-4 py-3 tabular-nums text-muted-foreground">
                  {formatSessions(group.sessions)}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{rooms}</td>
                <td className="px-4 py-3">
                  {selected ? (
                    <Badge className="bg-success-bg text-success">
                      En tu horario
                    </Badge>
                  ) : conflict ? (
                    <Badge className="bg-warning-bg text-warning">
                      Cruce con {conflict.subject.name}
                    </Badge>
                  ) : (
                    <Badge className="bg-accent text-brand">Sin cruces</Badge>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {selected ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled
                      className="border-border-strong bg-muted text-muted-foreground"
                    >
                      Elegido
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onSelect(group)}
                    >
                      Elegir grupo
                    </Button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
