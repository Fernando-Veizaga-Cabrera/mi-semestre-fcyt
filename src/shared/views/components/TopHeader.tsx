import { Search } from "lucide-react";
import { Link, NavLink } from "react-router";
import { Input } from "@/shared/views/components/ui/input";

const modules = [
  { to: "/planificar", label: "Planificar semestre" },
  { to: "/oferta", label: "Oferta académica" },
  { to: "/horarios", label: "Horarios" },
  { to: "/docentes", label: "Docentes" },
];

export const TopHeader = () => {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-3 px-4 py-4 sm:px-6 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-6">
        <Link
          to="/planificar"
          className="shrink-0 self-start rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:self-center"
        >
          <span className="block text-lg font-semibold tracking-tight text-brand">
            Mi Semestre FCyT
          </span>
          <span className="block text-xs text-muted-foreground">
            Facultad de Ciencias y Tecnología
          </span>
        </Link>

        <nav
          aria-label="Módulos principales"
          className="flex items-center gap-1 overflow-x-auto md:justify-center md:overflow-visible"
        >
          {modules.map((module) => (
            <NavLink
              key={module.to}
              to={module.to}
              className={({ isActive }) =>
                `shrink-0 rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive
                    ? "bg-secondary font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`
              }
            >
              {module.label}
            </NavLink>
          ))}
        </nav>

        <div className="relative w-full md:w-56">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            placeholder="Buscar materia o docente"
            aria-label="Buscar materia o docente"
            className="pl-8"
          />
        </div>
      </div>
    </header>
  );
};
