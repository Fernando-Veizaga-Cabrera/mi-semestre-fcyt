import { Fragment } from "react";
import type { ClassSession, Weekday } from "@/shared/types/academic";
import type { ScheduleItem } from "@/shared/types/schedule";
import { dayLabels, toMinutes } from "@/shared/utils/schedule";

const days: Weekday[] = ["LU", "MA", "MI", "JU", "VI", "SA"];

const blockColors = [
  "bg-block-1 text-white",
  "bg-block-2 text-white",
  "bg-block-3 text-white",
  "bg-block-4 text-white",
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
        className="grid min-w-[760px] grid-cols-[56px_repeat(6,minmax(0,1fr))] gap-1"
      >
        <div />
        {days.map((day) => (
          <div
            key={day}
            className="pb-1 text-center text-xs font-semibold text-muted-foreground"
          >
            {dayLabels[day]}
          </div>
        ))}

        {slots.map((start) => (
          <Fragment key={start}>
            <div className="pt-1.5 text-xs tabular-nums text-muted-foreground">
              {start}
            </div>
            {days.map((day) => {
              const cell = blocks.get(`${day}-${start}`) ?? [];

              return (
                <div
                  key={`${day}-${start}`}
                  className="flex min-h-[58px] flex-col gap-0.5 rounded-md bg-muted p-0.5"
                >
                  {cell.map(({ item, session }) => (
                    <div
                      key={session.id}
                      className={`flex-1 rounded-sm px-2 py-1.5 text-xs leading-tight ${
                        colors.get(item.subject.id) ?? blockColors[0]
                      }`}
                    >
                      <p className="truncate font-semibold">
                        {item.subject.name}
                      </p>
                      <p className="truncate text-[11px] text-white/90">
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
