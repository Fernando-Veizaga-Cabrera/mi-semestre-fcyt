import { Search } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router';
import { GlobalSearch } from '@/global-search/views/components/GlobalSearch';

const modules = [
  { to: '/planificar', label: 'Planificar semestre' },
  { to: '/oferta', label: 'Oferta académica' },
  { to: '/horarios', label: 'Horarios' },
  { to: '/docentes', label: 'Docentes' },
];

export const TopHeader = () => {
  const { pathname, search } = useLocation();

  const params = new URLSearchParams(search);
  const query = params.get('q');

  const initialQuery = pathname === '/buscar' ? query : '';

  return (
    <header className="sticky top-0 z-50 bg-brand text-brand-foreground shadow-[0_2px_10px_rgba(11,58,117,0.25)]">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8 2xl:px-12 flex items-center gap-3 py-3 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-3">
        <Link
          to="/planificar"
          className="flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:ring-2 focus-visible:ring-brand-foreground focus-visible:outline-none"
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
                `relative rounded-md px-3 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-foreground focus-visible:outline-none ${
                  isActive
                    ? 'bg-white/15 text-brand-foreground'
                    : 'text-brand-muted hover:bg-white/10 hover:text-brand-foreground'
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

        <div className="hidden w-full max-w-[380px] lg:block lg:justify-self-end">
          <GlobalSearch
            key={`${pathname}?${search}`}
            initialQuery={initialQuery ?? ''}
          />
        </div>

        <Link
          to="/buscar"
          aria-label="Buscar"
          className="ml-auto rounded-md p-2 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brand-foreground focus-visible:outline-none lg:hidden"
        >
          <Search aria-hidden="true" className="size-5" />
        </Link>
      </div>
    </header>
  );
};
