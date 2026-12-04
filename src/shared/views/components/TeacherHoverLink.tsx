import { Link } from "react-router";
import {
  getTeacher,
  isPlaceholderTeacher,
} from "@/shared/services/academic";
import type { CourseGroup } from "@/shared/types/academic";
import { formatSessions } from "@/shared/utils/schedule";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/shared/views/components/ui/hover-card";

export const TeacherHoverLink = ({
  teacherId,
  subjectName,
  group,
}: {
  teacherId: string;
  subjectName: string;
  group: CourseGroup;
}) => {
  const teacher = getTeacher(teacherId);

  if (!teacher || isPlaceholderTeacher(teacher.id)) {
    return <span className="font-medium">{teacher?.name ?? "—"}</span>;
  }

  const rooms = [
    ...new Set(group.sessions.map((session) => session.room)),
  ].join(", ");

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Link
          to={`/docentes/${teacher.id}`}
          className="rounded-sm font-medium text-brand underline decoration-border-strong underline-offset-4 transition-colors hover:text-brand/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {teacher.name}
        </Link>
      </HoverCardTrigger>
      <HoverCardContent className="w-80 shadow-card ring-border-soft">
        <p className="font-semibold">{teacher.name}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {subjectName} · Grupo {group.code}
        </p>
        <p className="text-sm text-muted-foreground">
          {formatSessions(group.sessions)} · Aula {rooms}
        </p>
        <Link
          to={`/docentes/${teacher.id}`}
          className="mt-3 inline-block rounded-sm text-sm font-semibold text-foreground underline-offset-4 hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Ver ficha del docente ›
        </Link>
      </HoverCardContent>
    </HoverCard>
  );
};
