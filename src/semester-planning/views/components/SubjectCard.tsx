import { Badge } from "@/shared/views/components/ui/badge";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import type { Subject } from "@/shared/types/academic";
import { cn } from "@/shared/utils/utils";

export const SubjectCard = ({
  subject,
  groupCount,
  selectedGroupCode,
  onOpen,
}: {
  subject: Subject;
  groupCount: number;
  selectedGroupCode?: string;
  onOpen: () => void;
}) => {
  const selected = Boolean(selectedGroupCode);

  return (
    <Card
      className={cn(
        "h-full py-0 shadow-card ring-1 transition-colors",
        selected
          ? "ring-success/50"
          : "ring-border-soft hover:ring-brand/40",
      )}
    >
      <CardContent className="flex h-full flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {subject.code}
          </span>
          <Badge
            variant="secondary"
            className={cn(
              "rounded-sm px-2 text-xs font-semibold",
              selected
                ? "bg-success-bg text-success"
                : "bg-muted text-muted-foreground",
            )}
          >
            {selected ? `Grupo ${selectedGroupCode}` : `${groupCount} grupos`}
          </Badge>
        </div>

        <h3 className="text-base font-semibold leading-snug">
          {subject.name}
        </h3>

        <div className="mt-auto">
          <Button
            type="button"
            variant={selected ? "outline" : "default"}
            className={cn(
              "w-full",
              selected &&
                "border-border-strong bg-card text-brand hover:border-brand hover:bg-accent",
            )}
            onClick={onOpen}
          >
            {selected ? "Cambiar grupo" : "Ver grupos"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
