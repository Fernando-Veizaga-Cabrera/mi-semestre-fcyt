import { User } from "lucide-react";
import { useEffect } from "react";
import { useParams } from "react-router";
import {
  getTeacher,
  isPlaceholderTeacher,
} from "@/shared/services/academic";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import { TeacherList } from "@/teachers/views/components/TeacherList";
import { TeacherProfile } from "@/teachers/views/components/TeacherProfile";

export const TeachersPage = () => {
  const { teacherId } = useParams<{ teacherId: string }>();
  const found = teacherId ? getTeacher(teacherId) : undefined;
  const selected =
    found && !isPlaceholderTeacher(found.id) ? found : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [selected?.id]);

  return (
    <section className="space-y-5">
      <h1 className="sr-only">Docentes</h1>

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
        <div className={`min-w-0 ${selected ? "hidden lg:block" : ""}`}>
          <TeacherList selectedId={selected?.id} />
        </div>

        <div className={`min-w-0 ${selected ? "" : "hidden lg:block"}`}>
          {selected ? (
            <TeacherProfile teacher={selected} />
          ) : (
            <Card className="py-0 shadow-card ring-border-soft">
              <CardContent className="flex flex-col items-center gap-3 px-5 py-16 text-center">
                <div className="grid size-[72px] place-items-center rounded-full bg-accent text-brand">
                  <User aria-hidden="true" className="size-8" />
                </div>
                <h2 className="text-lg font-semibold">Elige un docente</h2>
                <p className="max-w-[44ch] text-sm text-muted-foreground">
                  Busca por apellido en la lista de docentes para ver qué
                  materias dicta, sus horarios y sus aulas.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
};
