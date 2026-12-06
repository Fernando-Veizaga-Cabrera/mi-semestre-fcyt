import { Search } from 'lucide-react';
import { careers } from '@/shared/data';
import { levelsFor } from '@/shared/services/academic';
import type { CareerId, Level } from '@/shared/types/academic';
import { cn } from '@/shared/utils/utils';
import { Button } from '@/shared/views/components/ui/button';
import { Card, CardContent } from '@/shared/views/components/ui/card';
import { Input } from '@/shared/views/components/ui/input';

const fieldClass =
  'h-[42px] w-full cursor-pointer rounded-sm border border-border-strong bg-card px-3 text-[15px] text-foreground outline-none transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25';

export type OfferOrder = 'name' | 'groups';

type OfferFiltersProps = {
  careerId: CareerId;
  level: Level;
  query: string;
  order: OfferOrder;
  onCareerChange: (careerId: CareerId) => void;
  onLevelChange: (level: Level) => void;
  onQueryChange: (query: string) => void;
  onOrderChange: (order: OfferOrder) => void;
};

export const OfferFilters = ({
  careerId,
  level,
  query,
  order,
  onCareerChange,
  onLevelChange,
  onQueryChange,
  onOrderChange,
}: OfferFiltersProps) => {
  const levels = levelsFor(careerId);

  return (
    <Card className="shadow-card ring-border-soft">
      <CardContent className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="career" className="text-[13px] font-semibold">
            Carrera
          </label>
          <select
            id="career"
            value={careerId}
            onChange={(event) => onCareerChange(event.target.value as CareerId)}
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
                onClick={() => onLevelChange(option)}
                className={cn(
                  'h-[42px] min-w-11 rounded-sm px-2 text-xs font-semibold',
                  level === option
                    ? 'border-brand bg-brand text-brand-foreground hover:bg-brand hover:text-brand-foreground'
                    : 'border-border-strong bg-card text-foreground hover:border-brand hover:bg-accent'
                )}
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
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="query"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Nombre o código"
              className="h-[42px] rounded-sm border-border-strong bg-card pr-3 pl-9 text-[15px] placeholder:text-subtle focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 md:text-[15px]"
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
            onChange={(event) =>
              onOrderChange(event.target.value as OfferOrder)
            }
            className={fieldClass}
          >
            <option value="name">Nombre (A-Z)</option>
            <option value="groups">Más grupos</option>
          </select>
        </div>
      </CardContent>
    </Card>
  );
};
