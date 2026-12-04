import { careers } from "@/shared/data";
import { levelsFor } from "@/shared/services/academic";
import {
  allSearchLevels,
  allSearchTurns,
  useSearchStore,
} from "@/shared/store/search";
import type { CareerId } from "@/shared/types/academic";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";

const fieldClass =
  "h-9 w-full cursor-pointer rounded-sm border border-border-strong bg-card px-2.5 text-sm text-foreground outline-none transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25";

const checkboxClass =
  "size-4 shrink-0 accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const SearchFilters = () => {
  const {
    type,
    careerId,
    levels,
    turns,
    setType,
    setCareer,
    toggleLevel,
    toggleTurn,
    resetFilters,
  } = useSearchStore();
  const levelOptions =
    careerId === "all" ? allSearchLevels : levelsFor(careerId);

  return (
    <Card className="py-0 shadow-card ring-border-soft lg:sticky lg:top-[84px]">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Filtros</h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-mr-2 text-brand hover:bg-accent hover:text-brand"
            onClick={resetFilters}
          >
            Limpiar filtros
          </Button>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-[13px] font-semibold">Tipo</legend>
          <div className="space-y-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={type.subject}
                onChange={(event) =>
                  setType("subject", event.target.checked)
                }
                className={checkboxClass}
              />
              Materias
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={type.teacher}
                onChange={(event) =>
                  setType("teacher", event.target.checked)
                }
                className={checkboxClass}
              />
              Docentes
            </label>
          </div>
        </fieldset>

        <div className="space-y-1.5">
          <label htmlFor="search-career" className="text-[13px] font-semibold">
            Carrera
          </label>
          <select
            id="search-career"
            value={careerId}
            onChange={(event) =>
              setCareer(event.target.value as CareerId | "all")
            }
            className={fieldClass}
          >
            <option value="all">Todas las carreras</option>
            {careers.map((career) => (
              <option key={career.id} value={career.id}>
                {career.name}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-[13px] font-semibold">Nivel</legend>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
            {levelOptions.map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={levels.includes(option)}
                  onChange={() => toggleLevel(option)}
                  className={checkboxClass}
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-[13px] font-semibold">Turno</legend>
          <div className="space-y-2">
            {allSearchTurns.map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={turns.includes(option)}
                  onChange={() => toggleTurn(option)}
                  className={checkboxClass}
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      </CardContent>
    </Card>
  );
};
