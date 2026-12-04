import { Search, Trash2 } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { careers } from "@/shared/data";
import { levelsFor } from "@/shared/services/academic";
import { getSelectedItems } from "@/shared/services/planning";
import { useSemesterPlan } from "@/shared/store/semester-plan";
import type { CareerId, Level } from "@/shared/types/academic";
import { formatSessions } from "@/shared/utils/schedule";
import { cn } from "@/shared/utils/utils";
import { Badge } from "@/shared/views/components/ui/badge";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import { Input } from "@/shared/views/components/ui/input";

const fieldClass =
  "h-[42px] w-full cursor-pointer rounded-sm border border-border-strong bg-card px-3 text-[15px] text-foreground outline-none transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25";

const steps = [
  "Carrera y nivel",
  "Materias y grupos",
  "Revisar y exportar",
];

export const PlanningSidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const {
    careerId,
    level,
    selection,
    started,
    query,
    validationAttempted,
    setCareerId,
    setLevel,
    setStarted,
    setSelection,
    replaceSelection,
    clearSelection,
    restorePlan,
    setQuery,
    setValidationAttempted,
    setConflictGroupId,
  } = useSemesterPlan();
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const careerRef = useRef<HTMLSelectElement>(null);
  const levelRef = useRef<HTMLButtonElement>(null);

  const selectedItems = getSelectedItems(selection).filter(
    (item) =>
      item.subject.careerId === careerId &&
      item.subject.level === level,
  );
  const selectedCount = selectedItems.length;
  const step = !started || !careerId || !level ? 1 : selectedCount ? 3 : 2;
  const levelOptions = careerId
    ? levelsFor(careerId)
    : [...new Set([...levelsFor("sistemas"), ...levelsFor("informatica")])].sort();
  const careerError = validationAttempted && !careerId;
  const levelError = validationAttempted && !level;

  const snapshot = () => ({
    careerId,
    level,
    selection: { ...selection },
    started,
  });

  const handleCareerChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextCareer = event.target.value as CareerId | "";
    const previous = snapshot();
    const nextLevel =
      nextCareer && level && levelsFor(nextCareer).includes(level)
        ? level
        : "";

    setCareerId(nextCareer);
    setLevel(nextLevel);
    setStarted(false);
    setValidationAttempted(false);
    setQuery("");
    setConflictGroupId(null);
    setConfirmRemove(null);

    if (selectedCount) {
      clearSelection();
      toast.info("Se cambió la carrera y se limpió el horario.", {
        action: {
          label: "Deshacer",
          onClick: () => restorePlan(previous),
        },
      });
    }

    if (pathname !== "/planificar") {
      navigate("/planificar");
    }
  };

  const handleLevelChange = (nextLevel: Level) => {
    if (nextLevel === level) {
      return;
    }

    const previous = snapshot();
    setLevel(nextLevel);
    setStarted(false);
    setValidationAttempted(false);
    setQuery("");
    setConflictGroupId(null);
    setConfirmRemove(null);

    if (selectedCount) {
      clearSelection();
      toast.info("Se cambió el nivel y se limpió el horario.", {
        action: {
          label: "Deshacer",
          onClick: () => restorePlan(previous),
        },
      });
    }

    if (pathname !== "/planificar") {
      navigate("/planificar");
    }
  };

  const handleStart = () => {
    if (!careerId) {
      setValidationAttempted(true);
      careerRef.current?.focus();
      return;
    }

    if (!level) {
      setValidationAttempted(true);
      levelRef.current?.focus();
      return;
    }

    setValidationAttempted(false);
    setStarted(true);
    navigate("/planificar");
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);

    if (pathname !== "/planificar") {
      navigate("/planificar");
    }
  };

  const handleRemove = (subjectId: string, subjectName: string) => {
    const previous = { ...selection };
    setSelection(subjectId, undefined);
    setConfirmRemove(null);
    setConflictGroupId(null);
    toast.success(`Quitaste ${subjectName} de tu horario.`, {
      action: {
        label: "Deshacer",
        onClick: () => replaceSelection(previous),
      },
    });
  };

  return (
    <Card className="py-0 shadow-card ring-border-soft lg:sticky lg:top-[84px]">
      <CardContent className="space-y-4 p-5">
        <div className="space-y-3">
          <h2 className="text-xl font-bold tracking-tight">
            Planificar semestre
          </h2>

          <div
            role="group"
            aria-label={`Paso ${step} de 3`}
            className="grid grid-cols-3 gap-1.5"
          >
            {steps.map((label, index) => {
              const number = index + 1;
              const state =
                number < step ? "done" : number === step ? "now" : "next";

              return (
                <div key={label} className="min-w-0 space-y-1">
                  <div
                    className={cn(
                      "h-1 rounded-sm",
                      state === "next" ? "bg-border" : "bg-brand",
                    )}
                  />
                  <p
                    className={cn(
                      "text-[11px] leading-tight",
                      state === "now"
                        ? "font-semibold text-brand"
                        : state === "done"
                          ? "text-foreground"
                          : "text-muted-foreground",
                    )}
                  >
                    {number}. {label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="plan-career" className="text-[13px] font-semibold">
            Carrera
          </label>
          <select
            id="plan-career"
            ref={careerRef}
            value={careerId}
            onChange={handleCareerChange}
            aria-invalid={careerError}
            aria-describedby={careerError ? "plan-career-error" : undefined}
            className={cn(
              fieldClass,
              careerError &&
                "border-destructive focus-visible:border-destructive",
            )}
          >
            <option value="" disabled>
              Elige tu carrera
            </option>
            {careers.map((career) => (
              <option key={career.id} value={career.id}>
                {career.name}
              </option>
            ))}
          </select>
          {careerError && (
            <p
              id="plan-career-error"
              className="text-xs font-medium text-destructive"
            >
              Elige tu carrera para continuar.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <span id="plan-level-label" className="text-[13px] font-semibold">
            Nivel
          </span>
          <div
            role="group"
            aria-labelledby="plan-level-label"
            aria-describedby={levelError ? "plan-level-error" : undefined}
            className="flex flex-wrap items-center gap-1.5"
          >
            {levelOptions.map((option, index) => (
              <Button
                key={option}
                ref={index === 0 ? levelRef : undefined}
                type="button"
                variant="outline"
                aria-pressed={level === option}
                onClick={() => handleLevelChange(option)}
                className={cn(
                  "h-[42px] min-w-10 rounded-sm px-2 text-xs font-semibold",
                  level === option
                    ? "border-brand bg-brand text-brand-foreground hover:bg-brand hover:text-brand-foreground"
                    : "border-border-strong bg-card text-foreground hover:border-brand hover:bg-accent",
                )}
              >
                {option}
              </Button>
            ))}
          </div>
          {levelError && (
            <p
              id="plan-level-error"
              className="text-xs font-medium text-destructive"
            >
              Elige tu nivel para continuar.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            El nivel es el semestre del plan de estudios (A = primero).
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="plan-search" className="text-[13px] font-semibold">
            Buscar
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="plan-search"
              type="search"
              value={query}
              disabled={!started}
              onChange={(event) => handleQueryChange(event.target.value)}
              placeholder={
                started
                  ? "Buscar materia de tu nivel"
                  : "Elegí carrera y nivel para buscar"
              }
              className="h-[42px] rounded-sm border-border-strong bg-card pl-9 pr-3 text-[15px] placeholder:text-subtle focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:bg-muted md:text-[15px]"
            />
          </div>
        </div>

        {started && selectedCount > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">
                Mis materias ({selectedCount})
              </span>
              <Badge className="bg-success-bg text-success">
                Sin cruces
              </Badge>
            </div>

            <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
              {selectedItems.map(({ subject, group }) => {
                const rooms = [
                  ...new Set(group.sessions.map((session) => session.room)),
                ].join(", ");

                return (
                  <div
                    key={subject.id}
                    className="rounded-sm border border-border-soft bg-card p-2.5"
                  >
                    {confirmRemove === subject.id ? (
                      <div className="space-y-2">
                        <p className="text-xs">
                          ¿Quitar <b>{subject.name}</b> de tu horario?
                        </p>
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-border-strong bg-card text-foreground hover:bg-accent"
                            onClick={() => setConfirmRemove(null)}
                          >
                            Cancelar
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() =>
                              handleRemove(subject.id, subject.name)
                            }
                          >
                            Quitar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">
                            {subject.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            Grupo {group.code} ·{" "}
                            {formatSessions(group.sessions)}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            Aula {rooms}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Quitar ${subject.name} de mi horario`}
                          title="Quitar"
                          className="shrink-0 text-muted-foreground hover:bg-destructive-bg hover:text-destructive"
                          onClick={() => setConfirmRemove(subject.id)}
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          {!started ? (
            <>
              <Button
                type="button"
                className="w-full"
                onClick={handleStart}
              >
                Ver materias
              </Button>
              {(!careerId || !level) && (
                <p className="text-center text-xs text-muted-foreground">
                  Elegí tu carrera y tu nivel para continuar.
                </p>
              )}
            </>
          ) : (
            <>
              <Button type="button" disabled className="w-full">
                Exportar horario
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                La exportación se habilita en el próximo paso.
              </p>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
