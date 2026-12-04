import { ChevronRight } from "lucide-react";
import { Link, useLocation } from "react-router";
import { getTeacher } from "@/shared/services/academic";

const labels: Record<string, string> = {
  planificar: "Planificar",
  materia: "Materia",
  revisar: "Revisar",
  buscar: "Buscar",
  oferta: "Oferta académica",
  horarios: "Horarios",
  docentes: "Docentes",
};

export const Breadcrumbs = () => {
  const { pathname } = useLocation();
  const segments = pathname.split("/").filter(Boolean);

  if (!segments.length) {
    return null;
  }

  return (
    <nav
      aria-label="Migas de pan"
      className="mx-auto w-full max-w-6xl px-4 pt-5 sm:px-6"
    >
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {segments.map((segment, index) => {
          const path = `/${segments.slice(0, index + 1).join("/")}`;
          const label =
            labels[segment] ??
            (segments[0] === "docentes" && index === 1
              ? getTeacher(segment)?.name ?? segment
              : segment);
          const isLast = index === segments.length - 1;

          return (
            <li key={path} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 text-muted-foreground"
                />
              )}
              {isLast ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {label}
                </span>
              ) : (
                <Link
                  to={path}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
