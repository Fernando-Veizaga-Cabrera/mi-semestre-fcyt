import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { GroupTable } from '@/academic-offer/views/components/GroupTable';
import {
  OfferFilters,
  type OfferOrder,
} from '@/academic-offer/views/components/OfferFilters';
import { subjects } from '@/shared/data';
import {
  getCareer,
  getSubject,
  groupsFor,
  levelsFor,
} from '@/shared/services/academic';
import { findConflict } from '@/shared/services/planning';
import { useSemesterPlan } from '@/shared/store/semester-plan';
import type {
  CareerId,
  CourseGroup,
  Level,
  Subject,
} from '@/shared/types/academic';
import { normalizeText } from '@/shared/utils/text';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/shared/views/components/ui/accordion';
import { Badge } from '@/shared/views/components/ui/badge';
import { Button } from '@/shared/views/components/ui/button';
import { Card, CardContent } from '@/shared/views/components/ui/card';

const groupCount = (subjectId: string) => groupsFor(subjectId).length;

const getOffer = (
  careerId: CareerId,
  level: Level,
  query: string,
  order: OfferOrder
) => {
  const search = normalizeText(query.trim());

  return subjects
    .filter(
      (subject) => subject.careerId === careerId && subject.level === level
    )
    .filter(
      (subject) =>
        !search ||
        normalizeText(`${subject.name} ${subject.code}`).includes(search)
    )
    .sort((a, b) =>
      order === 'name'
        ? a.name.localeCompare(b.name)
        : groupCount(b.id) - groupCount(a.id)
    );
};

export const AcademicOfferPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const materiaId = searchParams.get('materia');
  const initialSubject = materiaId ? getSubject(materiaId) : undefined;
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
    initialSubject?.careerId ?? 'sistemas'
  );
  const [level, setLevel] = useState<Level>(initialSubject?.level ?? 'A');
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<OfferOrder>('name');
  const [openIds, setOpenIds] = useState<string[]>(
    initialSubject ? [initialSubject.id] : []
  );
  const [prevMateriaId, setPrevMateriaId] = useState(materiaId);

  if (materiaId !== prevMateriaId) {
    setPrevMateriaId(materiaId);
    setCareerId(initialSubject?.careerId ?? 'sistemas');
    setLevel(initialSubject?.level ?? 'A');
    setQuery('');
    setOrder('name');
    setOpenIds(initialSubject ? [initialSubject.id] : []);
  }

  const careerName = getCareer(careerId)?.name ?? '';
  const offer = getOffer(careerId, level, query, order);

  useEffect(() => {
    if (!initialSubject) {
      return;
    }

    document
      .getElementById(`subject-${initialSubject.id}`)
      ?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [initialSubject]);

  const handleCareerChange = (nextCareer: CareerId) => {
    setCareerId(nextCareer);
    setLevel(levelsFor(nextCareer)[0] ?? 'A');
  };

  const openPlanContext = (subject: Subject) => {
    setPlanCareerId(subject.careerId);
    setPlanLevel(subject.level);
    setPlanStarted(true);
  };

  const handleChooseGroup = (subject: Subject, group: CourseGroup) => {
    const hasSelection = Object.keys(selection).length > 0;
    const sameContext =
      planCareerId === subject.careerId && planLevel === subject.level;

    if (hasSelection && !sameContext) {
      const planCareerName =
        (planCareerId && getCareer(planCareerId)?.name) || 'otra carrera';

      toast.warning(
        `Tu planificador está en ${planCareerName}${
          planLevel ? ` · Nivel ${planLevel}` : ''
        }. Cambiá de carrera o nivel para agregar ${subject.name}.`,
        {
          action: {
            label: 'Ir a Planificar',
            onClick: () => navigate('/planificar'),
          },
        }
      );
      return;
    }

    const snapshot = {
      careerId: planCareerId,
      level: planLevel,
      selection: { ...selection },
      started: planStarted,
    };
    const conflict = findConflict({ subject, group }, selection, subject.id);

    openPlanContext(subject);

    if (conflict) {
      setConflictGroupId(group.id);
      navigate(`/planificar/materia/${subject.id}`);
      return;
    }

    const previousGroupId = selection[subject.id];
    const message = previousGroupId
      ? `Cambiaste ${subject.name} al grupo ${group.code}.`
      : `Agregaste ${subject.name} ${group.code} a tu horario.`;

    replaceSelection({ ...selection, [subject.id]: group.id });
    setConflictGroupId(null);

    toast.success(message, {
      action: {
        label: 'Deshacer',
        onClick: () => restorePlan(snapshot),
      },
      cancel: {
        label: 'Ver mi horario',
        onClick: () => navigate('/planificar'),
      },
    });
  };

  const emptyTitle = query
    ? `No hay materias que coincidan con “${query}”`
    : 'No hay materias para este nivel';
  const emptyHint = query
    ? 'Revisá cómo está escrito o buscá por el código de la materia.'
    : 'Probá con otro nivel o carrera.';

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Oferta académica
        </h1>
        <p className="text-muted-foreground">
          {careerName} · Nivel {level} · {offer.length}{' '}
          {offer.length === 1 ? 'materia' : 'materias'}
        </p>
      </div>

      <OfferFilters
        careerId={careerId}
        level={level}
        query={query}
        order={order}
        onCareerChange={handleCareerChange}
        onLevelChange={setLevel}
        onQueryChange={setQuery}
        onOrderChange={setOrder}
      />

      {offer.length === 0 ? (
        <Card className="py-0 shadow-card ring-border-soft">
          <CardContent className="space-y-3 p-8 text-center">
            <p className="font-medium">{emptyTitle}</p>
            <p className="text-sm text-muted-foreground">{emptyHint}</p>
            {query && (
              <Button
                type="button"
                variant="outline"
                className="border-border-strong bg-card text-brand hover:border-brand hover:bg-accent"
                onClick={() => setQuery('')}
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
                      <span className="block text-xs font-medium text-muted-foreground tabular-nums">
                        {subject.code}
                      </span>
                    </div>
                    <Badge
                      variant="secondary"
                      className="h-[22px] rounded-sm bg-muted px-2 text-xs font-semibold text-muted-foreground"
                    >
                      {count} {count === 1 ? 'grupo' : 'grupos'}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <GroupTable
                    items={subjectGroups}
                    subject={subject}
                    selectedGroupId={selection[subject.id]}
                    onSelect={(group) => handleChooseGroup(subject, group)}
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
