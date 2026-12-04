import { TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ScheduleConflict } from "@/shared/services/planning";
import type { CourseGroup, Subject } from "@/shared/types/academic";
import { formatSessions } from "@/shared/utils/schedule";
import { Button } from "@/shared/views/components/ui/button";

export const ConflictAlert = ({
  subject,
  group,
  conflict,
  alternatives,
  onChoose,
  onCancel,
}: {
  subject: Subject;
  group: CourseGroup;
  conflict: ScheduleConflict;
  alternatives: CourseGroup[];
  onChoose: (group: CourseGroup) => void;
  onCancel: () => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    node.scrollIntoView({ block: "center", behavior: "smooth" });
    node.focus({ preventScroll: true });
  }, [group.id]);

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className="rounded-sm border border-warning/40 bg-warning-bg p-4 text-sm text-warning outline-none focus-visible:ring-2 focus-visible:ring-warning/40"
    >
      <div className="flex items-start gap-3">
        <TriangleAlert
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0"
        />
        <div className="space-y-2">
          <p className="font-semibold">Cruce de horario</p>
          <p>
            El grupo {group.code} de {subject.name} choca con{" "}
            <b>{conflict.subject.name}</b> (
            {formatSessions([conflict.session])}).
          </p>

          {alternatives.length ? (
            <div className="space-y-1.5">
              <p>Estos grupos entran sin cruces:</p>
              <div className="flex flex-wrap gap-1.5">
                {alternatives.slice(0, 3).map((option) => (
                  <Button
                    key={option.id}
                    type="button"
                    size="sm"
                    onClick={() => onChoose(option)}
                  >
                    Elegir {option.code} · {formatSessions(option.sessions)}
                  </Button>
                ))}
              </div>
              {alternatives.length > 3 && (
                <p className="text-xs">
                  Hay más grupos sin cruces en la tabla.
                </p>
              )}
            </div>
          ) : (
            <p>
              Ningún grupo de esta materia entra sin cruces. Podés
              cambiar el grupo de {conflict.subject.name}.
            </p>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-warning/40 bg-card text-warning hover:bg-warning-bg"
            onClick={onCancel}
          >
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  );
};
