import { X } from "lucide-react";
import { careers } from "@/shared/data";
import { formatTurns } from "@/shared/services/search";
import { levelsFor } from "@/shared/services/academic";
import {
  allSearchLevels,
  allSearchTurns,
  useSearchStore,
} from "@/shared/store/search";

const FilterChip = ({
  label,
  ariaLabel,
  onRemove,
}: {
  label: string;
  ariaLabel: string;
  onRemove: () => void;
}) => (
  <button
    type="button"
    aria-label={ariaLabel}
    onClick={onRemove}
    className="inline-flex h-7 items-center gap-1 rounded-sm border border-border-strong bg-card px-2 text-xs font-medium text-foreground transition-colors hover:border-brand hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    {label}
    <X aria-hidden="true" className="size-3" />
  </button>
);

export const SearchActiveFilters = () => {
  const {
    type,
    careerId,
    levels,
    turns,
    setType,
    setCareer,
    setLevels,
    setTurns,
  } = useSearchStore();
  const levelOptions =
    careerId === "all" ? allSearchLevels : levelsFor(careerId);
  const careerName =
    careers.find((career) => career.id === careerId)?.name ?? "";
  const levelsFiltered = levels.length !== levelOptions.length;
  const turnsFiltered = turns.length !== allSearchTurns.length;
  const levelLabel =
    levels.length === 1 ? "Nivel" : "Niveles";
  const turnLabel = turns.length === 1 ? "Turno" : "Turnos";

  return (
    <div
      aria-label="Filtros activos"
      className="flex flex-wrap items-center gap-1.5"
    >
      {type.subject && (
        <FilterChip
          label="Materias"
          ariaLabel="Quitar filtro Materias"
          onRemove={() => setType("subject", false)}
        />
      )}
      {type.teacher && (
        <FilterChip
          label="Docentes"
          ariaLabel="Quitar filtro Docentes"
          onRemove={() => setType("teacher", false)}
        />
      )}
      {careerId !== "all" && (
        <FilterChip
          label={careerName}
          ariaLabel={`Quitar filtro ${careerName}`}
          onRemove={() => setCareer("all")}
        />
      )}
      {levelsFiltered && (
        <FilterChip
          label={`${levelLabel}: ${levels.length ? levels.join(", ") : "ninguno"}`}
          ariaLabel="Quitar filtro de niveles"
          onRemove={() => setLevels(levelOptions)}
        />
      )}
      {turnsFiltered && (
        <FilterChip
          label={`${turnLabel}: ${
            turns.length ? formatTurns(turns) : "ninguno"
          }`}
          ariaLabel="Quitar filtro de turnos"
          onRemove={() => setTurns(allSearchTurns)}
        />
      )}
    </div>
  );
};
