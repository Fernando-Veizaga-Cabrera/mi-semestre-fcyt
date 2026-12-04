import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { levelsFor, subjectsForLevel } from "@/shared/services/academic";
import {
  filterSearchEntries,
  isValidQuery,
  searchEntries,
  sortSearchEntries,
  suggestCorrection,
} from "@/shared/services/search";
import {
  allSearchLevels,
  allSearchTurns,
  useSearchStore,
} from "@/shared/store/search";
import { useSemesterPlan } from "@/shared/store/semester-plan";
import type { CareerId, Level } from "@/shared/types/academic";
import { cn } from "@/shared/utils/utils";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import { Input } from "@/shared/views/components/ui/input";
import { SearchActiveFilters } from "@/global-search/views/components/SearchActiveFilters";
import { SearchFilters } from "@/global-search/views/components/SearchFilters";
import { SearchResultCard } from "@/global-search/views/components/SearchResultCard";

const chipClass =
  "h-auto min-h-8 whitespace-normal rounded-sm border-border-strong bg-card px-3 py-1.5 text-left text-xs font-medium text-foreground hover:border-brand hover:bg-accent";

export const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get("q") ?? "").trim();
  const {
    type,
    careerId,
    levels,
    turns,
    order,
    recent,
    setType,
    setCareer,
    setLevels,
    setTurns,
    setOrder,
    resetFilters,
    addRecent,
  } = useSearchStore();
  const { careerId: planCareerId, level: planLevel } = useSemesterPlan();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const levelOptions =
    careerId === "all" ? allSearchLevels : levelsFor(careerId);
  const valid = Boolean(q) && isValidQuery(q);
  const invalid = Boolean(q) && !isValidQuery(q);
  const results = useMemo(
    () =>
      valid
        ? sortSearchEntries(
            filterSearchEntries(searchEntries(q), {
              type,
              careerId,
              levels,
              turns,
            }),
            order,
          )
        : [],
    [valid, q, type, careerId, levels, turns, order],
  );
  const correction =
    valid && results.length === 0 ? suggestCorrection(q) : null;
  const suggestionCareer = (planCareerId || "sistemas") as CareerId;
  const suggestionLevel = (planLevel || "A") as Level;
  const suggestions = useMemo(
    () =>
      subjectsForLevel(suggestionCareer, suggestionLevel).slice(0, 6),
    [suggestionCareer, suggestionLevel],
  );
  const filtersCount =
    (type.subject && type.teacher ? 0 : 1) +
    (careerId !== "all" ? 1 : 0) +
    (levels.length !== levelOptions.length ? 1 : 0) +
    (turns.length !== allSearchTurns.length ? 1 : 0);

  const runSearch = (value: string) => {
    const term = value.trim();

    if (!term) {
      setSearchParams({});
      return;
    }

    addRecent(term);
    setSearchParams({ q: term });
    setFiltersOpen(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = String(
      new FormData(event.currentTarget).get("q") ?? "",
    );
    runSearch(value);
  };

  const handleMyLevel = () => {
    const career = planCareerId || "all";

    setCareer(career);

    if (career === "all") {
      setLevels(allSearchLevels);
    } else if (planLevel && levelsFor(career).includes(planLevel)) {
      setLevels([planLevel]);
    } else {
      setLevels(levelsFor(career));
    }

    setTurns(allSearchTurns);
    setType("subject", true);
    setType("teacher", true);
    setSearchParams({});
    setFiltersOpen(false);
  };

  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {q ? `Resultados para “${q}”` : "Buscar"}
        </h1>
        <p className="text-muted-foreground">
          Buscá materias y docentes de la gestión II-2026.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-1.5 lg:hidden"
      >
        <label
          htmlFor="search-page-query"
          className="text-[13px] font-semibold"
        >
          Buscar
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="search-page-query"
              name="q"
              key={q}
              type="search"
              defaultValue={q}
              placeholder="Materia, código o docente"
              aria-invalid={invalid}
              aria-describedby={
                invalid ? "search-page-error" : undefined
              }
              className="h-[42px] rounded-sm border-border-strong bg-card pl-9 pr-3 text-[15px] placeholder:text-subtle focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 md:text-[15px]"
            />
          </div>
          <Button type="submit">Buscar</Button>
        </div>
        {invalid && (
          <p
            id="search-page-error"
            className="text-xs font-medium text-destructive"
          >
            Escribe al menos una letra o número.
          </p>
        )}
      </form>

      {!q ? (
        <Card className="py-0 shadow-card ring-border-soft">
          <CardContent className="space-y-5 p-5">
            <div className="space-y-2">
              <h2 className="text-base font-semibold">
                Búsquedas recientes
              </h2>
              {recent.length ? (
                <div className="flex flex-wrap gap-2">
                  {recent.map((term) => (
                    <Button
                      key={term}
                      type="button"
                      variant="outline"
                      size="sm"
                      className={chipClass}
                      onClick={() => runSearch(term)}
                    >
                      {term}
                    </Button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Todavía no buscaste nada.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-semibold">
                Sugerencias de tu nivel ({suggestionLevel})
              </h2>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((subject) => (
                  <Button
                    key={subject.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    className={chipClass}
                    onClick={() => runSearch(subject.name)}
                  >
                    {subject.name} · {subject.code}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : !valid ? (
        <Card className="py-0 shadow-card ring-border-soft">
          <CardContent className="space-y-3 p-8 text-center">
            <p className="font-medium">
              Escribe al menos una letra o número.
            </p>
            <p className="text-sm text-muted-foreground">
              Por ejemplo: “Cálculo” o “2008054”.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="lg:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-border-strong bg-card text-brand hover:border-brand hover:bg-accent"
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <SlidersHorizontal aria-hidden="true" className="size-3.5" />
              Filtros{filtersCount ? ` (${filtersCount})` : ""}
            </Button>
          </div>

          <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
            <div
              className={cn(
                filtersOpen ? "block" : "hidden",
                "min-w-0 lg:block",
              )}
            >
              <SearchFilters />
            </div>

            <section className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SearchActiveFilters />

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="search-order"
                    className="text-xs font-semibold"
                  >
                    Ordenar por
                  </label>
                  <select
                    id="search-order"
                    value={order}
                    onChange={(event) =>
                      setOrder(event.target.value as "name" | "type")
                    }
                    className="h-9 rounded-sm border border-border-strong bg-card px-2 text-sm text-foreground outline-none transition-colors hover:border-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25"
                  >
                    <option value="name">Nombre (A-Z)</option>
                    <option value="type">Tipo</option>
                  </select>
                </div>
              </div>

              <p aria-live="polite" className="text-sm font-semibold">
                {results.length}{" "}
                {results.length === 1 ? "resultado" : "resultados"}
              </p>

              {results.length ? (
                <div className="space-y-2">
                  {results.map((entry) => (
                    <SearchResultCard
                      key={`${entry.type}-${entry.id}`}
                      entry={entry}
                      query={q}
                    />
                  ))}
                </div>
              ) : (
                <Card className="py-0 shadow-card ring-border-soft">
                  <CardContent className="space-y-3 p-8 text-center">
                    <p className="font-medium">
                      No encontramos resultados para “{q}”.
                    </p>
                    {correction && (
                      <p className="text-sm text-muted-foreground">
                        ¿Quisiste decir{" "}
                        <button
                          type="button"
                          className="font-semibold text-brand underline underline-offset-4 hover:text-brand/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => runSearch(correction.title)}
                        >
                          {correction.title}
                        </button>
                        ?
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Revisá cómo está escrita la palabra, buscá por el
                      código de la materia o quitá algunos filtros.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="border-border-strong bg-card text-brand hover:border-brand hover:bg-accent"
                        onClick={resetFilters}
                      >
                        Limpiar filtros
                      </Button>
                      <Button type="button" onClick={handleMyLevel}>
                        Ver mi nivel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  );
};
