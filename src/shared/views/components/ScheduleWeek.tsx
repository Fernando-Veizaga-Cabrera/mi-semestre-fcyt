import { Fragment } from "react";
import type { ClassSession, Weekday } from "@/shared/types/academic";
import type { ScheduleItem } from "@/shared/types/schedule";
import { classStarts } from "@/shared/utils/schedule";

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

export type ScheduleGhost = {
  item: ScheduleItem;
  conflictName: string;
};

export const ScheduleWeek = ({
  items,
  ghost,
}: {
  items: ScheduleItem[];
  ghost?: ScheduleGhost;
}) => {
  if (!items.length) {
    return null;
  }

  const usedSlots = [
    ...items.flatMap((item) =>
      item.group.sessions.map((session) => session.start),
    ),
    ...(ghost
      ? ghost.item.group.sessions.map((session) => session.start)
      : []),
  ];
  const lastSlot = Math.max(
    ...usedSlots.map((start) => classStarts.indexOf(start)),
  );
  const slots = classStarts.slice(0, Math.max(6, lastSlot + 1));

  const blocks = new Map<string, Block[]>();
  const colors = new Map<string, string>();
  const ghostKeys = new Set(
    ghost
      ? ghost.item.group.sessions.map(
          (session) => `${session.day}-${session.start}`,
        )
      : [],
  );

  for (const item of items) {
    if (!colors.has(item.subject.code)) {
      colors.set(
        item.subject.code,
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
        className="grid min-w-[680px] grid-cols-[56px_repeat(6,minmax(0,1fr))] gap-1"
      >
        <div />
        {days.map((day) => (
          <div
            key={day}
            className="pb-1 text-center text-xs font-semibold text-muted-foreground"
          >
            {day}
          </div>
        ))}

        {slots.map((start) => (
          <Fragment key={start}>
            <div className="pt-1.5 text-xs tabular-nums text-muted-foreground">
              {start}
            </div>
            {days.map((day) => {
              const cell = blocks.get(`${day}-${start}`) ?? [];
              const hasGhost = ghostKeys.has(`${day}-${start}`);

              return (
                <div
                  key={`${day}-${start}`}
                  className="flex min-h-[58px] flex-col gap-0.5 rounded-md bg-muted p-0.5"
                >
                  {cell.map(({ item, session }) => (
                    <div
                      key={session.id}
                      className={`flex-1 rounded-sm px-2 py-1.5 text-xs leading-tight ${
                        colors.get(item.subject.code) ?? blockColors[0]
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
                  {ghost && hasGhost && (
                    <div className="flex-1 rounded-sm border border-dashed border-warning bg-warning-bg px-2 py-1.5 text-xs leading-tight text-warning">
                      <p className="truncate font-semibold">
                        {ghost.item.subject.name} {ghost.item.group.code}
                      </p>
                      <p className="truncate text-[11px]">
                        Cruce con {ghost.conflictName}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
};
