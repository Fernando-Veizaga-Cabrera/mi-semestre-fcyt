import { ChevronLeft } from "lucide-react";
import { Link } from "react-router";
import { itemsForTeacher } from "@/shared/services/academic";
import type { Teacher } from "@/shared/types/academic";
import { ScheduleWeek } from "@/shared/views/components/ScheduleWeek";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import { TeacherGroupsTable } from "@/teachers/views/components/TeacherGroupsTable";

const currentTerm = "II-2026";

const nameParticles = new Set([
  "de",
  "del",
  "la",
  "las",
  "los",
  "y",
  "da",
  "das",
  "do",
  "dos",
  "van",
  "von",
]);

const initialsFor = (name: string) => {
  const parts = name
    .split(/\s+/)
    .filter(
      (part) => part && !nameParticles.has(part.toLowerCase()),
    );

  if (!parts.length) {
    return "?";
  }

  const first = parts[0][0];
  const second = (parts[2] ?? parts[1] ?? parts[0])[0];

  return `${first}${second}`.toUpperCase();
};

export const TeacherProfile = ({ teacher }: { teacher: Teacher }) => {
  const items = itemsForTeacher(teacher.id);
  const subjectCount = new Set(
    items.map((item) => item.subject.code),
  ).size;

  return (
    <div className="min-w-0 space-y-4">
      <Button
        variant="ghost"
        asChild
        className="-ml-2 w-fit text-brand hover:bg-accent hover:text-brand"
      >
        <Link to="/docentes">
          <ChevronLeft aria-hidden="true" className="size-4" />
          Volver a Docentes
        </Link>
      </Button>

      <Card className="py-0 shadow-card ring-border-soft">
        <CardContent className="flex items-center gap-4 p-5">
          <div className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-lg font-bold text-brand">
            {initialsFor(teacher.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] font-bold leading-tight tracking-tight">
              {teacher.name}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Gestión {currentTerm} · {subjectCount}{" "}
              {subjectCount === 1 ? "materia" : "materias"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="py-0 shadow-card ring-border-soft">
        <CardContent className="space-y-3 p-5">
          <h3 className="text-lg font-semibold">
            Materias, horarios y aulas
          </h3>
          <TeacherGroupsTable items={items} />
        </CardContent>
      </Card>

      <Card className="py-0 shadow-card ring-border-soft">
        <CardContent className="space-y-3 p-5">
          <h3 className="text-lg font-semibold">Semana del docente</h3>
          <ScheduleWeek items={items} />
        </CardContent>
      </Card>
    </div>
  );
};
