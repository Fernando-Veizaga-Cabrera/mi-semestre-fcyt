import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  subjectsForTeacher,
  teachersForDirectory,
} from "@/shared/services/academic";
import { normalizeText } from "@/shared/utils/text";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";
import { Input } from "@/shared/views/components/ui/input";

const HighlightedName = ({ name, query }: { name: string; query: string }) => {
  const term = query.trim();
  const index = normalizeText(name).indexOf(normalizeText(term));

  if (!term || index < 0) {
    return <>{name}</>;
  }

  return (
    <>
      {name.slice(0, index)}
      <mark className="bg-transparent font-bold text-inherit underline underline-offset-2">
        {name.slice(index, index + term.length)}
      </mark>
      {name.slice(index + term.length)}
    </>
  );
};

export const TeacherList = ({ selectedId }: { selectedId?: string }) => {
  const [query, setQuery] = useState("");
  const selectedRef = useRef<HTMLAnchorElement>(null);

  const directory = useMemo(
    () =>
      teachersForDirectory.map((teacher) => ({
        teacher,
        subjects: subjectsForTeacher(teacher.id),
      })),
    [],
  );

  const term = query.trim();
  const search = normalizeText(term);
  const filtered = directory.filter(
    ({ teacher }) => !search || normalizeText(teacher.name).includes(search),
  );

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <Card className="py-0 shadow-card ring-border-soft lg:sticky lg:top-[84px]">
      <CardContent className="space-y-4 p-5">
        <h2 className="text-xl font-bold tracking-tight">Docentes</h2>

        <div className="space-y-1.5">
          <label
            htmlFor="teacher-search"
            className="text-[13px] font-semibold"
          >
            Buscar por nombre o apellido
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="teacher-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ejemplo: Céspedes"
              className="h-[42px] rounded-sm border-border-strong bg-card pl-9 pr-3 text-[15px] placeholder:text-subtle focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 md:text-[15px]"
            />
          </div>
        </div>

        <p aria-live="polite" className="text-xs text-muted-foreground">
          {term
            ? `${filtered.length} ${
                filtered.length === 1 ? "coincidencia" : "coincidencias"
              }`
            : `${directory.length} docentes`}
        </p>

        {filtered.length ? (
          <nav
            aria-label="Lista de docentes"
            className="max-h-[520px] space-y-1.5 overflow-y-auto pr-1"
          >
            {filtered.map(({ teacher, subjects }) => {
              const isSelected = teacher.id === selectedId;

              return (
                <Link
                  key={teacher.id}
                  ref={isSelected ? selectedRef : undefined}
                  to={`/docentes/${teacher.id}`}
                  aria-current={isSelected ? "page" : undefined}
                  className={`block rounded-sm border px-3.5 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isSelected
                      ? "border-brand bg-accent"
                      : "border-border-soft bg-card hover:border-brand hover:bg-accent/60"
                  }`}
                >
                  <span
                    className={`block truncate text-sm font-semibold ${
                      isSelected ? "text-brand" : ""
                    }`}
                  >
                    <HighlightedName name={teacher.name} query={term} />
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {subjects.length
                      ? subjects.map((subject) => subject.name).join(" · ")
                      : "Sin materias"}
                  </span>
                </Link>
              );
            })}
          </nav>
        ) : (
          <div className="space-y-2 py-4 text-center">
            <p className="text-sm text-muted-foreground">
              No encontramos docentes con “{term}”.
            </p>
            <Button
              type="button"
              variant="link"
              className="text-brand"
              onClick={() => setQuery("")}
            >
              Limpiar búsqueda
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
