import { AlertCircle, ChevronLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
} from "react-router";
import { toast } from "sonner";
import {
  getCareer,
  getGroup,
  getSubject,
  groupsFor,
  subjectsForLevel,
} from "@/shared/services/academic";
import {
  findConflict,
  getSelectedItems,
  groupsWithoutConflict,
} from "@/shared/services/planning";
import { useSemesterPlan } from "@/shared/store/semester-plan";
import type { CourseGroup } from "@/shared/types/academic";
import { normalizeText } from "@/shared/utils/text";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import { ConflictAlert } from "@/semester-planning/views/components/ConflictAlert";
import { GroupTable } from "@/semester-planning/views/components/GroupTable";
import { PlanningSchedule } from "@/semester-planning/views/components/PlanningSchedule";
import { SubjectCard } from "@/semester-planning/views/components/SubjectCard";

export const PlanningPage = () => {
  const navigate = useNavigate();
  const { subjectId } = useParams<{ subjectId?: string }>();
  const pageRef = useRef<HTMLElement>(null);
  const {
    careerId,
    level,
    selection,
    started,
    query,
    validationAttempted,
    conflictGroupId,
    view,
    setCareerId,
    setLevel,
    setStarted,
    setSelection,
    replaceSelection,
    setQuery,
    setView,
    setConflictGroupId,
  } = useSemesterPlan();

  const subject = subjectId ? getSubject(subjectId) : undefined;

  useEffect(() => {
    if (!subject) {
      return;
    }

    if (careerId === subject.careerId && level === subject.level) {
      if (!started) {
        setStarted(true);
      }
      return;
    }

    setCareerId(subject.careerId);
    setLevel(subject.level);
    setStarted(true);
    replaceSelection({});
    setConflictGroupId(null);
  }, [
    subject,
    careerId,
    level,
    started,
    setCareerId,
    setLevel,
    setStarted,
    replaceSelection,
    setConflictGroupId,
  ]);

  useEffect(() => {
    if (!subjectId) {
      setConflictGroupId(null);
      return;
    }

    const group = conflictGroupId ? getGroup(conflictGroupId) : undefined;

    if (group && group.subjectId !== subjectId) {
      setConflictGroupId(null);
    }
  }, [subjectId, conflictGroupId, setConflictGroupId]);

  useEffect(() => {
    if (started) {
      pageRef.current?.scrollIntoView({ block: "start" });
    }
  }, [started, subjectId]);

  if (subjectId && !subject) {
    return <Navigate to="/planificar" replace />;
  }

  const hasContext = Boolean(careerId && level);
  const selectedItems = getSelectedItems(selection).filter(
    (item) =>
      item.subject.careerId === careerId &&
      item.subject.level === level,
  );

  if (!started || !careerId || !level) {
    return (
      <section
        ref={pageRef}
        className="min-w-0 scroll-mt-24 space-y-4"
      >
        <h1 className="sr-only">Planificar semestre</h1>

        {validationAttempted && !hasContext && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-sm border border-destructive/30 bg-destructive-bg px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <p>
              Falta elegir carrera y nivel. Completá los dos campos
              marcados para ver tus materias.
            </p>
          </div>
        )}

        <Card className="border border-dashed border-border-strong bg-muted/30 py-0 shadow-none ring-0">
          <CardContent className="flex min-h-[420px] flex-col items-center justify-center gap-2 p-10 text-center">
            <h2 className="text-xl font-semibold">
              {hasContext
                ? "Presioná Ver materias"
                : "Elige tu carrera y nivel"}
            </h2>
            <p className="max-w-[48ch] text-sm text-muted-foreground">
              {hasContext
                ? "Ya elegiste carrera y nivel. Presioná Ver materias para ver tus materias, sus grupos y armar tu horario."
                : "Así te mostramos tus materias, sus grupos y tu horario semanal."}
            </p>
          </CardContent>
        </Card>
      </section>
    );
  }

  const careerName = getCareer(careerId)?.name ?? "";
  const levelSubjects = subjectsForLevel(careerId, level);
  const search = normalizeText(query.trim());
  const filteredSubjects = levelSubjects.filter(
    (item) =>
      !search ||
      normalizeText(`${item.name} ${item.code}`).includes(search),
  );

  const subjectGroups = subject ? groupsFor(subject.id) : [];
  const conflictGroup = conflictGroupId ? getGroup(conflictGroupId) : undefined;
  const conflictCandidate =
    subject && conflictGroup && conflictGroup.subjectId === subject.id
      ? { subject, group: conflictGroup }
      : undefined;
  const conflict = conflictCandidate
    ? findConflict(
        conflictCandidate,
        selection,
        conflictCandidate.subject.id,
      )
    : null;
  const activeConflictGroup = conflict
    ? conflictCandidate?.group
    : undefined;
  const alternatives =
    subject && conflict
      ? groupsWithoutConflict(subject.id, selection).filter(
          (group) =>
            group.id !== selection[subject.id] &&
            group.id !== activeConflictGroup?.id,
        )
      : [];
  const ghost =
    subject && activeConflictGroup && conflict
      ? {
          item: { subject, group: activeConflictGroup },
          conflictName: conflict.subject.name,
        }
      : undefined;

  const handleSelectGroup = (group: CourseGroup) => {
    if (!subject) {
      return;
    }

    const conflict = findConflict(
      { subject, group },
      selection,
      subject.id,
    );

    if (conflict) {
      setConflictGroupId(group.id);
      return;
    }

    const previousGroupId = selection[subject.id];
    const message = previousGroupId
      ? `Cambiaste ${subject.name} al grupo ${group.code}.`
      : `Agregaste ${subject.name} ${group.code} a tu horario.`;

    setSelection(subject.id, group.id);
    setConflictGroupId(null);

    toast.success(message, {
      action: {
        label: "Deshacer",
        onClick: () => setSelection(subject.id, previousGroupId),
      },
    });
  };

  return (
    <section
      ref={pageRef}
      className="min-w-0 scroll-mt-24 space-y-4"
    >
      <h1 className="sr-only">Planificar semestre</h1>

      {subject ? (
        <>
          <div className="space-y-1">
            <Button
              variant="ghost"
              asChild
              className="-ml-2 w-fit text-brand hover:bg-accent hover:text-brand"
            >
              <Link to="/planificar">
                <ChevronLeft aria-hidden="true" className="size-4" />
                Volver a las materias
              </Link>
            </Button>
            <h2 className="text-xl font-bold tracking-tight">
              Grupos de {subject.name}{" "}
              <span className="font-medium text-muted-foreground">
                · {subject.code}
              </span>
            </h2>
            <p className="text-sm text-muted-foreground">
              Nivel {subject.level} · {subjectGroups.length} grupos ·
              Elegí un grupo para tu horario.
            </p>
          </div>

          <Card className="py-0 shadow-card ring-border-soft">
            <CardContent className="p-4">
              <GroupTable
                subject={subject}
                items={subjectGroups}
                selection={selection}
                conflictGroupId={activeConflictGroup?.id}
                onSelect={handleSelectGroup}
              />
            </CardContent>
          </Card>

          {conflict && activeConflictGroup && (
            <ConflictAlert
              subject={subject}
              group={activeConflictGroup}
              conflict={conflict}
              alternatives={alternatives}
              onChoose={handleSelectGroup}
              onCancel={() => setConflictGroupId(null)}
            />
          )}

          <PlanningSchedule
            items={selectedItems}
            view={view}
            onViewChange={setView}
            ghost={ghost}
          />
        </>
      ) : (
        <>
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight">
              Materias del nivel {level}
            </h2>
            <p className="text-muted-foreground">
              {careerName} · {filteredSubjects.length}{" "}
              {filteredSubjects.length === 1 ? "materia" : "materias"}
              {search ? ` de ${levelSubjects.length}` : ""} · elegí un
              grupo por materia
            </p>
          </div>

          {filteredSubjects.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {filteredSubjects.map((item) => {
                const selectedGroup = selection[item.id]
                  ? getGroup(selection[item.id])
                  : undefined;

                return (
                  <SubjectCard
                    key={item.id}
                    subject={item}
                    groupCount={groupsFor(item.id).length}
                    selectedGroupCode={selectedGroup?.code}
                    onOpen={() =>
                      navigate(`/planificar/materia/${item.id}`)
                    }
                  />
                );
              })}
            </div>
          ) : (
            <Card className="py-0 shadow-card ring-border-soft">
              <CardContent className="space-y-3 p-8 text-center">
                <p className="font-medium">
                  No hay materias que coincidan con “{query.trim()}”.
                </p>
                <p className="text-sm text-muted-foreground">
                  Revisá cómo está escrito o buscá por el código de la
                  materia.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="border-border-strong bg-card text-brand hover:border-brand hover:bg-accent"
                  onClick={() => setQuery("")}
                >
                  Limpiar búsqueda
                </Button>
              </CardContent>
            </Card>
          )}

          <PlanningSchedule
            items={selectedItems}
            view={view}
            onViewChange={setView}
          />
        </>
      )}
    </section>
  );
};
