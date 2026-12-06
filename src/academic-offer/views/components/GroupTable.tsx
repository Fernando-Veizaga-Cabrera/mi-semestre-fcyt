import type { CourseGroup, Subject } from '@/shared/types/academic';
import { formatRooms, formatSessions, getTurn } from '@/shared/utils/schedule';
import { cn } from '@/shared/utils/utils';
import { Button } from '@/shared/views/components/ui/button';
import { TeacherHoverLink } from '@/shared/views/components/TeacherHoverLink';

export const GroupTable = ({
  items,
  subject,
  selectedGroupId,
  onSelect,
}: {
  items: CourseGroup[];
  subject: Subject;
  selectedGroupId?: string;
  onSelect: (group: CourseGroup) => void;
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            <th className="py-2 pr-4 font-semibold">Grupo</th>
            <th className="py-2 pr-4 font-semibold">Docente</th>
            <th className="py-2 pr-4 font-semibold">Días y hora</th>
            <th className="py-2 pr-4 font-semibold">Turno</th>
            <th className="py-2 pr-4 font-semibold">Aula</th>
            <th className="py-2 text-right font-semibold">Acción</th>
          </tr>
        </thead>
        <tbody>
          {items.map((group) => {
            const turn = getTurn(group.sessions[0].start);
            const isSelected = selectedGroupId === group.id;

            return (
              <tr
                key={group.id}
                className="border-b border-border last:border-0 hover:bg-muted/40"
              >
                <td className="py-2.5 pr-4 font-medium">{group.code}</td>
                <td className="py-2.5 pr-4">
                  <TeacherHoverLink
                    teacherId={group.teacherId}
                    subjectName={subject.name}
                    group={group}
                  />
                </td>
                <td className="py-2.5 pr-4 text-muted-foreground">
                  {formatSessions(group.sessions)}
                </td>
                <td className="py-2.5 pr-4 text-muted-foreground">{turn}</td>
                <td className="py-2.5 pr-4 text-muted-foreground">
                  {formatRooms(group.sessions)}
                </td>
                <td className="py-2.5 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSelected}
                    onClick={() => onSelect(group)}
                    className={cn(
                      'border-border-strong',
                      isSelected
                        ? 'bg-muted text-muted-foreground'
                        : 'bg-card text-brand hover:border-brand hover:bg-accent'
                    )}
                  >
                    {isSelected ? 'Elegido' : 'Elegir grupo'}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
