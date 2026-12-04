import { Fragment } from "react";
import type { ClassSession, Weekday } from "@/shared/types/academic";
import type { ScheduleItem } from "@/shared/types/schedule";
import { dayLabels, toMinutes } from "@/shared/utils/schedule";

const days: Weekday[] = ["LU", "MA", "MI", "JU", "VI", "SA"];

const blockColors = [
  "bg-accent text-accent-foreground",
  "bg-secondary text-secondary-foreground",
  "bg-muted text-foreground",
  "bg-brand-muted text-brand",
];

type Block = {
  item: ScheduleItem;
  session: ClassSession;
};

export const ScheduleWeek = ({ items }: { items: ScheduleItem[] }) => {
  const slots = [
    ...new Set(
      items.flatMap((item) =>
        item.group.sessions.map((session) => session.start),
      ),
    ),
  ].sort((a, b) => toMinutes(a) - toMinutes(b));

  if (!slots.length) {
    return null;
  }

  const blocks = new Map<string, Block[]>();
  const colors = new Map<string, string>();

  for (const item of items) {
    if (!colors.has(item.subject.id)) {
      colors.set(
        item.subject.id,
        blockColors[colors.size % blockColors.length],
      );
    }

    for (const session of item.group.sessions) {
      const key = `${session.day}-${session.start}`;
      const list = blocks.get(key) ?? [];
      list.push({ item, session });
      blocks.set(key, list);
    }
  }

  return (
    <div className="overflow-x-auto">
      <div
        role="table"
        aria-label="Horario semanal"
        className="grid min-w-[760px] grid-cols-[64px_repeat(6,minmax(0,1fr))] gap-px overflow-hidden rounded-xl border border-border-soft bg-border shadow-card"
      >
        <div className="bg-card p-2" />
        {days.map((day) => (
          <div
            key={day}
            className="bg-card p-2 text-center text-xs font-semibold text-muted-foreground"
          >
            {dayLabels[day]}
          </div>
        ))}

        {slots.map((start) => (
          <Fragment key={start}>
            <div className="bg-card p-2 text-xs tabular-nums text-muted-foreground">
              {start}
            </div>
            {days.map((day) => {
              const cell = blocks.get(`${day}-${start}`) ?? [];

              return (
                <div
                  key={`${day}-${start}`}
                  className="min-h-[56px] space-y-1 bg-card p-1"
                >
                  {cell.map(({ item, session }) => (
                    <div
                      key={session.id}
                      className={`rounded-md px-2 py-1 text-xs ${
                        colors.get(item.subject.id) ?? blockColors[0]
                      }`}
                    >
                      <p className="font-medium leading-tight">
                        {item.subject.name}
                      </p>
                      <p className="text-[11px] opacity-80">
                        {item.group.code} · {session.room}
                      </p>
                    </div>
                  ))}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
};
