import { RotateCcw, Search } from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent,
} from "react";
import { useNavigate } from "react-router";
import {
  formatEntryMeta,
  isValidQuery,
  searchEntries,
  searchIndex,
  suggestCorrection,
  type SubjectSearchEntry,
  type TeacherSearchEntry,
} from "@/shared/services/search";
import { useSearchStore } from "@/shared/store/search";
import { useSemesterPlan } from "@/shared/store/semester-plan";
import type { CareerId, Level } from "@/shared/types/academic";
import { HighlightedText } from "@/shared/views/components/HighlightedText";
import { Input } from "@/shared/views/components/ui/input";

type RecentOption = {
  kind: "recent";
  id: string;
  query: string;
  label: string;
};

type SubjectOption = {
  kind: "subject";
  id: string;
  entry: SubjectSearchEntry;
};

type TeacherOption = {
  kind: "teacher";
  id: string;
  entry: TeacherSearchEntry;
};

type AllOption = {
  kind: "all";
  id: string;
  query: string;
  count: number;
};

type CorrectionOption = {
  kind: "correction";
  id: string;
  query: string;
  label: string;
};

type SearchOption =
  | RecentOption
  | SubjectOption
  | TeacherOption
  | AllOption
  | CorrectionOption;

type SearchSection = {
  id: string;
  title?: string;
  empty?: string;
  options: SearchOption[];
};

export const GlobalSearch = ({
  initialQuery = "",
}: {
  initialQuery?: string;
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const { recent, addRecent } = useSearchStore();
  const { careerId, level } = useSemesterPlan();
  const suggestionCareer = (careerId || "sistemas") as CareerId;
  const suggestionLevel = (level || "A") as Level;

  const suggestionEntries = useMemo(
    () =>
      searchIndex
        .filter(
          (entry): entry is SubjectSearchEntry =>
            entry.type === "subject" &&
            entry.careerId === suggestionCareer &&
            entry.level === suggestionLevel,
        )
        .slice(0, 3),
    [suggestionCareer, suggestionLevel],
  );

  const sections = useMemo<SearchSection[]>(() => {
    const term = query.trim();

    if (!term) {
      return [
        {
          id: "recent",
          title: "Búsquedas recientes",
          empty: "Sin búsquedas recientes.",
          options: recent.map((value, index) => ({
            kind: "recent",
            id: `recent-${index}`,
            query: value,
            label: value,
          })),
        },
        {
          id: "suggestions",
          title: `Sugerencias de tu nivel (${suggestionLevel})`,
          options: suggestionEntries.map((entry) => ({
            kind: "subject",
            id: `suggestion-${entry.id}`,
            entry,
          })),
        },
      ];
    }

    if (!isValidQuery(term) || term.length < 2) {
      return [];
    }

    const matches = searchEntries(term);
    const subjects = matches
      .filter(
        (entry): entry is SubjectSearchEntry =>
          entry.type === "subject",
      )
      .slice(0, 4);
    const teachers = matches
      .filter(
        (entry): entry is TeacherSearchEntry =>
          entry.type === "teacher",
      )
      .slice(0, 3);
    const nextSections: SearchSection[] = [];

    if (subjects.length) {
      nextSections.push({
        id: "subjects",
        title: "Materias",
        options: subjects.map((entry) => ({
          kind: "subject",
          id: `subject-${entry.id}`,
          entry,
        })),
      });
    }

    if (teachers.length) {
      nextSections.push({
        id: "teachers",
        title: "Docentes",
        options: teachers.map((entry) => ({
          kind: "teacher",
          id: `teacher-${entry.id}`,
          entry,
        })),
      });
    }

    if (matches.length) {
      nextSections.push({
        id: "all",
        options: [
          {
            kind: "all",
            id: "all",
            query: term,
            count: matches.length,
          },
        ],
      });
    } else {
      const correction = suggestCorrection(term);
      nextSections.push({
        id: "no-results",
        title: "Sin coincidencias",
        options: correction
          ? [
              {
                kind: "correction",
                id: "correction",
                query: correction.title,
                label: correction.title,
              },
            ]
          : [],
        empty: correction ? undefined : "No encontramos materias ni docentes.",
      });
    }

    return nextSections;
  }, [query, recent, suggestionEntries, suggestionLevel]);

  const flatOptions = sections.flatMap((section) => section.options);

  useEffect(() => {
    if (activeIndex < 0) {
      return;
    }

    document
      .getElementById(`global-search-option-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const close = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const submitSearch = (value: string) => {
    const term = value.trim();

    if (!term) {
      return;
    }

    addRecent(term);
    close();
    navigate(`/buscar?q=${encodeURIComponent(term)}`);
  };

  const selectOption = (option: SearchOption) => {
    if (option.kind === "recent" || option.kind === "all") {
      submitSearch(option.query);
      return;
    }

    if (option.kind === "correction") {
      submitSearch(option.query);
      return;
    }

    close();

    if (option.kind === "subject") {
      navigate(`/oferta?materia=${option.entry.id}`);
      return;
    }

    navigate(`/docentes/${option.entry.id}`);
  };

  const renderOption = (option: SearchOption) => {
    if (option.kind === "recent") {
      return (
        <>
          <RotateCcw
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
          />
          <span className="truncate">{option.label}</span>
        </>
      );
    }

    if (option.kind === "all") {
      return (
        <span className="flex min-w-0 items-center justify-between gap-2">
          <span className="truncate font-medium">
            Ver todos los resultados de “{option.query}”
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {option.count}
          </span>
        </span>
      );
    }

    if (option.kind === "correction") {
      return (
        <span>
          ¿Quisiste decir <b>{option.label}</b>?
        </span>
      );
    }

    return (
      <span className="min-w-0">
        <span className="block truncate font-medium">
          <HighlightedText text={option.entry.title} query={query} />
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {formatEntryMeta(option.entry)}
        </span>
      </span>
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);

      if (!flatOptions.length) {
        return;
      }

      setActiveIndex((current) =>
        current >= flatOptions.length - 1 ? 0 : current + 1,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);

      if (!flatOptions.length) {
        return;
      }

      setActiveIndex((current) =>
        current <= 0 ? flatOptions.length - 1 : current - 1,
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const active = flatOptions[activeIndex];

      if (open && active) {
        selectOption(active);
      } else {
        submitSearch(query);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  const term = query.trim();
  const showHint =
    Boolean(term) && isValidQuery(term) && term.length < 2;
  const showInvalid = Boolean(term) && !isValidQuery(term);

  return (
    <div
      className="group relative"
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget as Node | null,
          )
        ) {
          close();
        }
      }}
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-brand-muted group-focus-within:text-muted-foreground"
      />
      <Input
        type="search"
        value={query}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls="global-search-options"
        aria-activedescendant={
          open && activeIndex >= 0
            ? `global-search-option-${activeIndex}`
            : undefined
        }
        placeholder="Buscar materia, código o docente"
        aria-label="Buscar materia, código o docente"
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        className="h-10 rounded-lg border-transparent bg-white/15 pl-[38px] text-brand-foreground placeholder:text-brand-muted hover:bg-white/20 focus-visible:border-card focus-visible:bg-card focus-visible:text-foreground focus-visible:ring-3 focus-visible:ring-white/40"
      />

      {open && (
        <div
          id="global-search-options"
          role="listbox"
          aria-label="Resultados de búsqueda"
          className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-sm border border-border-soft bg-popover p-2 text-sm text-popover-foreground shadow-card"
        >
          {showInvalid && (
            <p className="px-2 py-3 text-sm text-destructive">
              Escribe al menos una letra o número. Por ejemplo:
              “Cálculo” o “2008054”.
            </p>
          )}

          {showHint && (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              Sigue escribiendo…
            </p>
          )}

          {!showInvalid &&
            !showHint &&
            sections.map((section) => (
              <div
                key={section.id}
                role="group"
                aria-label={section.title}
                className={
                  section.id === "all"
                    ? "mt-1 border-t border-border pt-1"
                    : undefined
                }
              >
                {section.title && (
                  <p className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {section.title}
                  </p>
                )}

                {section.options.length ? (
                  section.options.map((option) => {
                    const index = flatOptions.findIndex(
                      (item) => item.id === option.id,
                    );

                    return (
                      <button
                        key={option.id}
                        id={`global-search-option-${index}`}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        aria-selected={activeIndex === index}
                        onMouseDown={(event) =>
                          event.preventDefault()
                        }
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => selectOption(option)}
                        className={`flex w-full items-start gap-2 rounded-sm px-2 py-2 text-left transition-colors ${
                          activeIndex === index
                            ? "bg-accent"
                            : "hover:bg-muted/70"
                        }`}
                      >
                        {renderOption(option)}
                      </button>
                    );
                  })
                ) : (
                  section.empty && (
                    <p className="px-2 pb-2 text-sm text-muted-foreground">
                      {section.empty}
                    </p>
                  )
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  );
};
