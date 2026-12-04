import { useState, type ChangeEvent } from "react";
import { careers } from "@/shared/data";
import {
  getSubject,
  groupsForLevel,
  levelsFor,
  subjectsForLevel,
} from "@/shared/services/academic";
import type { CareerId, Level } from "@/shared/types/academic";
import type { ScheduleItem, Turn } from "@/shared/types/schedule";
import { getTurn } from "@/shared/utils/schedule";
import { ScheduleList } from "@/shared/views/components/ScheduleList";
import { ScheduleWeek } from "@/shared/views/components/ScheduleWeek";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/shared/views/components/ui/tabs";

type View = "list" | "week";
type TurnFilter = Turn | "Todos";

const turnos: TurnFilter[] = ["Todos", "Mañana", "Tarde", "Noche"];

const fieldClass =
  "h-[42px] w-full cursor-pointer rounded-sm border border-border-strong bg-card px-3 text-[15px] text-foreground outline-none transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25";

export const SchedulesPage = () => {
  const [careerId, setCareerId] = useState<CareerId>("sistemas");
  const [level, setLevel] = useState<Level>("A");
  const [turno, setTurno] = useState<TurnFilter>("Todos");
  const [subjectId, setSubjectId] = useState("all");
  const [view, setView] = useState<View>("list");

  const levels = levelsFor(careerId);
  const levelSubjects = subjectsForLevel(careerId, level);
  const careerName =
    careers.find((career) => career.id === careerId)?.name ?? "";
  const selectedSubject = levelSubjects.find(
    (subject) => subject.id === subjectId,
  );

  const items: ScheduleItem[] = groupsForLevel(careerId, level).flatMap(
    (group) => {
      const subject = getSubject(group.subjectId);
      const firstSession = group.sessions[0];

      if (!subject || !firstSession) {
        return [];
      }

      if (subjectId !== "all" && subject.id !== subjectId) {
        return [];
      }

      if (turno !== "Todos" && getTurn(firstSession.start) !== turno) {
        return [];
      }

      return [{ subject, group }];
    },
  );

  const firstSubjectId = (nextCareer: CareerId, nextLevel: Level) =>
    subjectsForLevel(nextCareer, nextLevel)[0]?.id ?? "all";

  const handleCareerChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextCareer = event.target.value as CareerId;
    const nextLevel = levelsFor(nextCareer)[0] ?? "A";
    setCareerId(nextCareer);
    setLevel(nextLevel);
    setSubjectId(
      view === "week" ? firstSubjectId(nextCareer, nextLevel) : "all",
    );
  };

  const handleLevelChange = (nextLevel: Level) => {
    setLevel(nextLevel);
    setSubjectId(
      view === "week" ? firstSubjectId(careerId, nextLevel) : "all",
    );
  };

  const handleViewChange = (value: string) => {
    const nextView = value as View;
    setView(nextView);

    if (nextView === "week" && subjectId === "all") {
      setSubjectId(firstSubjectId(careerId, level));
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-[28px] font-bold tracking-tight">
            Horarios
          </h1>
          <p className="text-muted-foreground">
            {careerName} · Nivel {level}
            {selectedSubject ? ` · ${selectedSubject.name}` : ""} ·{" "}
            {items.length} {items.length === 1 ? "grupo" : "grupos"}
          </p>
        </div>

        <Tabs value={view} onValueChange={handleViewChange}>
          <TabsList className="h-[34px] gap-0.5 bg-muted p-[3px]">
            <TabsTrigger
              value="list"
              className="rounded-sm px-4 text-[13px] font-semibold data-active:text-brand"
            >
              Lista
            </TabsTrigger>
            <TabsTrigger
              value="week"
              className="rounded-sm px-4 text-[13px] font-semibold data-active:text-brand"
            >
              Semana
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="py-0 shadow-card ring-border-soft">
        <CardContent className="grid gap-4 p-5 lg:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="career" className="text-[13px] font-semibold">
              Carrera
            </label>
            <select
              id="career"
              value={careerId}
              onChange={handleCareerChange}
              className={fieldClass}
            >
              {careers.map((career) => (
                <option key={career.id} value={career.id}>
                  {career.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <span id="level-label" className="text-[13px] font-semibold">
              Nivel
            </span>
            <div
              role="group"
              aria-labelledby="level-label"
              className="flex flex-wrap items-center gap-1.5"
            >
              {levels.map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant="outline"
                  aria-pressed={level === option}
                  onClick={() => handleLevelChange(option)}
                  className={`h-[42px] min-w-11 rounded-sm px-2 text-xs font-semibold ${
                    level === option
                      ? "border-brand bg-brand text-brand-foreground hover:bg-brand hover:text-brand-foreground"
                      : "border-border-strong bg-card text-foreground hover:border-brand hover:bg-accent"
                  }`}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span id="turno-label" className="text-[13px] font-semibold">
              Turno
            </span>
            <div
              role="group"
              aria-labelledby="turno-label"
              className="flex flex-wrap items-center gap-1.5"
            >
              {turnos.map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant="outline"
                  aria-pressed={turno === option}
                  onClick={() => setTurno(option)}
                  className={`h-[42px] rounded-sm px-3 text-xs font-semibold ${
                    turno === option
                      ? "border-brand bg-accent text-brand hover:bg-accent"
                      : "border-border-strong bg-card text-foreground hover:border-brand hover:bg-accent"
                  }`}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <label htmlFor="subject" className="text-[13px] font-semibold">
              Materia
            </label>
            <select
              id="subject"
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
              className={fieldClass}
            >
              <option value="all">Todas las materias</option>
              {levelSubjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {items.length === 0 ? (
        <Card className="py-0 shadow-card ring-border-soft">
          <CardContent className="space-y-3 p-8 text-center">
            <p className="font-medium">No hay grupos con estos filtros</p>
            <p className="text-sm text-muted-foreground">
              Probá con otra materia, otro turno o otro nivel.
            </p>
            {(turno !== "Todos" || subjectId !== "all") && (
              <Button
                type="button"
                variant="outline"
                className="border-border-strong bg-card text-brand hover:border-brand hover:bg-accent"
                onClick={() => {
                  setTurno("Todos");
                  setSubjectId("all");
                }}
              >
                Limpiar filtros
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="py-0 shadow-card ring-border-soft">
          <CardContent className="space-y-3 p-5">
            {view === "week" && subjectId === "all" && (
              <p className="text-sm text-muted-foreground">
                Hay muchos grupos. Elegí una materia para ver la semana
                con más detalle.
              </p>
            )}
            {view === "list" ? (
              <ScheduleList items={items} />
            ) : (
              <ScheduleWeek items={items} />
            )}
          </CardContent>
        </Card>
      )}
    </section>
  );
};
