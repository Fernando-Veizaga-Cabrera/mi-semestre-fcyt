import { CalendarDays } from "lucide-react";
import type { PlanView } from "@/shared/store/semester-plan";
import type { ScheduleItem } from "@/shared/types/schedule";
import { ScheduleList } from "@/shared/views/components/ScheduleList";
import {
  ScheduleWeek,
  type ScheduleGhost,
} from "@/shared/views/components/ScheduleWeek";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/shared/views/components/ui/tabs";

export const PlanningSchedule = ({
  items,
  view,
  onViewChange,
  ghost,
}: {
  items: ScheduleItem[];
  view: PlanView;
  onViewChange: (view: PlanView) => void;
  ghost?: ScheduleGhost;
}) => {
  return (
    <Card className="py-0 shadow-card ring-border-soft">
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">
            Mi horario semanal
          </h2>

          <Tabs
            value={view}
            onValueChange={(value) => onViewChange(value as PlanView)}
          >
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

        {items.length ? (
          view === "week" ? (
            <ScheduleWeek items={items} ghost={ghost} />
          ) : (
            <ScheduleList items={items} />
          )
        ) : (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <div className="grid size-14 place-items-center rounded-full bg-accent text-brand">
              <CalendarDays aria-hidden="true" className="size-6" />
            </div>
            <p className="font-semibold">Todavía no elegiste grupos</p>
            <p className="max-w-[44ch] text-sm text-muted-foreground">
              Abrí una materia, elegí un grupo y el bloque aparecerá acá
              con su día, hora y aula.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
