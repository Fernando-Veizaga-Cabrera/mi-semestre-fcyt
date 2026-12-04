import { Search } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { careers, subjects } from "@/shared/data";
import {
  getSubject,
  groupsFor,
  levelsFor,
} from "@/shared/services/academic";
import { findConflict } from "@/shared/services/planning";
import type {
  CareerId,
  CourseGroup,
  Level,
  Subject,
} from "@/shared/types/academic";
import { useSemesterPlan } from "@/shared/store/semester-plan";
import { formatSessions, getTurn } from "@/shared/utils/schedule";
import { normalizeText } from "@/shared/utils/text";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/views/components/ui/accordion";
import { Badge } from "@/shared/views/components/ui/badge";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import { Input } from "@/shared/views/components/ui/input";
import { TeacherHoverLink } from "@/shared/views/components/TeacherHoverLink";

type Order = "name" | "groups";

const fieldClass =
  "h-[42px] w-full cursor-pointer rounded-sm border border-border-strong bg-card px-3 text-[15px] text-foreground outline-none transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25";

const groupCount = (subjectId: string) => groupsFor(subjectId).length;

const GroupTable = ({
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
  if (!items.length) {
    return (
      <p className="pb-3 text-sm text-muted-foreground">
        Esta materia no tiene grupos cargados.
      </p>
    );
  }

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
            const rooms = [
              ...new Set(group.sessions.map((session) => session.room)),
            ].join(", ");
            const turn = group.sessions[0]
              ? getTurn(group.sessions[0].start)
              : "—";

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
                <td className="py-2.5 pr-4 text-muted-foreground">{rooms}</td>
                <td className="py-2.5 text-right">
                  {selectedGroupId === group.id ? (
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
                      variant="outline"
                      size="sm"
                      className="border-border-strong bg-card text-brand hover:border-brand hover:bg-accent"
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

export const AcademicOfferPage = () => {
  const [searchParams] = useSearchParams();
  const materiaId = searchParams.get("materia");

  return (
    <OfferContent
      key={materiaId ?? "oferta"}
      initialSubjectId={materiaId}
    />
  );
};

const OfferContent = ({
  initialSubjectId,
}: {
  initialSubjectId: string | null;
}) => {
  const navigate = useNavigate();
  const initialSubject = initialSubjectId
    ? getSubject(initialSubjectId)
    : undefined;
  const {
    careerId: planCareerId,
    level: planLevel,
    selection,
    started: planStarted,
    setCareerId: setPlanCareerId,
    setLevel: setPlanLevel,
    setStarted: setPlanStarted,
    replaceSelection,
    setConflictGroupId,
    restorePlan,
  } = useSemesterPlan();
  const [careerId, setCareerId] = useState<CareerId>(
    initialSubject?.careerId ?? "sistemas",
  );
  const [level, setLevel] = useState<Level>(
    initialSubject?.level ?? "A",
  );
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<Order>("name");
  const [openIds, setOpenIds] = useState<string[]>(
    initialSubject ? [initialSubject.id] : [],
  );

  const levels = levelsFor(careerId);
  const careerName =
    careers.find((career) => career.id === careerId)?.name ?? "";
  const search = normalizeText(query.trim());

  const offer = subjects
    .filter(
      (subject) =>
        subject.careerId === careerId && subject.level === level,
    )
    .filter(
      (subject) =>
        !search ||
        normalizeText(`${subject.name} ${subject.code}`).includes(search),
    )
    .sort((a, b) =>
      order === "name"
        ? a.name.localeCompare(b.name)
        : groupCount(b.id) - groupCount(a.id),
    );

  useEffect(() => {
    if (!initialSubject) {
      return;
    }

    const node = document.getElementById(
      `subject-${initialSubject.id}`,
    );

    if (!node) {
      return;
    }

    node.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [initialSubject]);

  const handleCareerChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextCareer = event.target.value as CareerId;
    setCareerId(nextCareer);
    setLevel(levelsFor(nextCareer)[0] ?? "A");
  };

  const handleChooseGroup = (subject: Subject, group: CourseGroup) => {
    const hasSelection = Object.keys(selection).length > 0;
    const sameContext =
      planCareerId === subject.careerId && planLevel === subject.level;

    if (hasSelection && !sameContext) {
      const planCareerName =
        careers.find((career) => career.id === planCareerId)?.name ??
        "otra carrera";

      toast.warning(
        `Tu planificador está en ${planCareerName}${
          planLevel ? ` · Nivel ${planLevel}` : ""
        }. Cambiá de carrera o nivel para agregar ${subject.name}.`,
        {
          action: {
            label: "Ir a Planificar",
            onClick: () => navigate("/planificar"),
          },
        },
      );
      return;
    }

    const snapshot = {
      careerId: planCareerId,
      level: planLevel,
      selection: { ...selection },
      started: planStarted,
    };
    const conflict = findConflict(
      { subject, group },
      selection,
      subject.id,
    );

    if (conflict) {
      setPlanCareerId(subject.careerId);
      setPlanLevel(subject.level);
      setPlanStarted(true);
      setConflictGroupId(group.id);
      navigate(`/planificar/materia/${subject.id}`);
      return;
    }

    const previousGroupId = selection[subject.id];
    const message = previousGroupId
      ? `Cambiaste ${subject.name} al grupo ${group.code}.`
      : `Agregaste ${subject.name} ${group.code} a tu horario.`;

    setPlanCareerId(subject.careerId);
    setPlanLevel(subject.level);
    setPlanStarted(true);
    replaceSelection({ ...selection, [subject.id]: group.id });
    setConflictGroupId(null);

    toast.success(message, {
      action: {
        label: "Deshacer",
        onClick: () => restorePlan(snapshot),
      },
      cancel: {
        label: "Ver mi horario",
        onClick: () => navigate("/planificar"),
      },
    });
  };

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Oferta académica
        </h1>
        <p className="text-muted-foreground">
          {careerName} · Nivel {level} · {offer.length}{" "}
          {offer.length === 1 ? "materia" : "materias"}
        </p>
      </div>

      <Card className="shadow-card ring-border-soft">
        <CardContent className="grid gap-4 lg:grid-cols-3">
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
                  onClick={() => setLevel(option)}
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

          <div className="space-y-1.5 lg:col-span-2">
            <label htmlFor="query" className="text-[13px] font-semibold">
              Buscar en la oferta
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nombre o código"
                className="h-[42px] rounded-sm border-border-strong bg-card pl-9 pr-3 text-[15px] placeholder:text-subtle focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 md:text-[15px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="order" className="text-[13px] font-semibold">
              Ordenar por
            </label>
            <select
              id="order"
              value={order}
              onChange={(event) => setOrder(event.target.value as Order)}
              className={fieldClass}
            >
              <option value="name">Nombre (A-Z)</option>
              <option value="groups">Más grupos</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {offer.length === 0 ? (
        <Card className="py-0 shadow-card ring-border-soft">
          <CardContent className="space-y-3 p-8 text-center">
            <p className="font-medium">
              {query
                ? `No hay materias que coincidan con “${query}”`
                : "No hay materias para este nivel"}
            </p>
            <p className="text-sm text-muted-foreground">
              {query
                ? "Revisá cómo está escrito o buscá por el código de la materia."
                : "Probá con otro nivel o carrera."}
            </p>
            {query && (
              <Button
                type="button"
                variant="outline"
                className="border-border-strong bg-card text-brand hover:border-brand hover:bg-accent"
                onClick={() => setQuery("")}
              >
                Limpiar búsqueda
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Accordion
          type="multiple"
          value={openIds}
          onValueChange={setOpenIds}
          className="gap-3"
        >
          {offer.map((subject) => {
            const subjectGroups = groupsFor(subject.id);
            const count = subjectGroups.length;

            return (
              <AccordionItem
                key={subject.id}
                value={subject.id}
                id={`subject-${subject.id}`}
                className="scroll-mt-24 rounded-xl bg-card text-sm text-card-foreground shadow-card ring-1 ring-border-soft"
              >
                <AccordionTrigger className="items-center gap-3 rounded-xl px-4 py-4 hover:bg-muted/40 hover:no-underline">
                  <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 text-left">
                      <span className="block text-base font-medium">
                        {subject.name}
                      </span>
                      <span className="block text-xs font-medium tabular-nums text-muted-foreground">
                        {subject.code}
                      </span>
                    </div>
                    <Badge
                      variant="secondary"
                      className="h-[22px] rounded-sm bg-muted px-2 text-xs font-semibold text-muted-foreground"
                    >
                      {count} {count === 1 ? "grupo" : "grupos"}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <GroupTable
                    items={subjectGroups}
                    subject={subject}
                    selectedGroupId={selection[subject.id]}
                    onSelect={(group) =>
                      handleChooseGroup(subject, group)
                    }
                  />
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </section>
  );
};
