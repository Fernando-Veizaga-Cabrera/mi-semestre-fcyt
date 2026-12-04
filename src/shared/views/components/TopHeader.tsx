import { Search } from "lucide-react";
import { Link, NavLink } from "react-router";
import { pageShell } from "@/shared/views/layouts/shell";
import { Input } from "@/shared/views/components/ui/input";

const modules = [
  { to: "/planificar", label: "Planificar semestre" },
  { to: "/oferta", label: "Oferta académica" },
  { to: "/horarios", label: "Horarios" },
  { to: "/docentes", label: "Docentes" },
];

export const TopHeader = () => {
  return (
    <header className="sticky top-0 z-50 bg-brand text-brand-foreground shadow-[0_2px_10px_rgba(11,58,117,0.25)]">
      <div
        className={`${pageShell} flex items-center gap-3 py-3 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-3`}
      >
        <Link
          to="/planificar"
          className="flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-foreground"
        >
          <span className="grid size-[38px] shrink-0 place-items-center rounded-lg bg-card text-xs font-bold tracking-wide text-brand">
            FCyT
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[15px] font-bold">
              Mi Semestre FCyT
            </span>
            <span className="truncate text-xs text-brand-muted">
              Facultad de Ciencias y Tecnología
            </span>
          </span>
        </Link>

        <nav
          aria-label="Módulos principales"
          className="hidden lg:flex lg:items-center lg:justify-center lg:gap-1"
        >
          {modules.map((module) => (
            <NavLink
              key={module.to}
              to={module.to}
              className={({ isActive }) =>
                `relative rounded-md px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-foreground ${
                  isActive
                    ? "bg-white/15 text-brand-foreground"
                    : "text-brand-muted hover:bg-white/10 hover:text-brand-foreground"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {module.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-1 h-[3px] rounded-full bg-brand-foreground"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="group relative hidden w-full max-w-[380px] lg:block lg:justify-self-end">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-muted group-focus-within:text-muted-foreground"
          />
          <Input
            type="search"
            placeholder="Buscar materia, código o docente"
            aria-label="Buscar materia, código o docente"
            className="h-10 rounded-lg border-transparent bg-white/15 pl-[38px] text-brand-foreground placeholder:text-brand-muted hover:bg-white/20 focus-visible:border-card focus-visible:bg-card focus-visible:text-foreground focus-visible:ring-3 focus-visible:ring-white/40"
          />
        </div>

        <Link
          to="/buscar"
          aria-label="Buscar"
          className="ml-auto rounded-md p-2 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-foreground lg:hidden"
        >
          <Search aria-hidden="true" className="size-5" />
        </Link>
      </div>
    </header>
  );
};
