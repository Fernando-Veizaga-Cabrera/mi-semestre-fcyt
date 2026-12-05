import { CalendarDays, Clock, List, Search, Users } from 'lucide-react';
import { NavLink } from 'react-router';

const items = [
  { to: '/planificar', label: 'Planificar', icon: CalendarDays },
  { to: '/oferta', label: 'Oferta', icon: List },
  { to: '/horarios', label: 'Horarios', icon: Clock },
  { to: '/docentes', label: 'Docentes', icon: Users },
  { to: '/buscar', label: 'Buscar', icon: Search },
];

export const MobileTabBar = () => {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-border bg-card lg:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-1 px-1 pt-2 pb-2.5 text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                isActive
                  ? 'text-brand'
                  : 'text-muted-foreground hover:text-foreground'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1/4 top-0 h-[3px] rounded-b bg-brand"
                  />
                )}
                <Icon aria-hidden="true" className="size-5" />
                {item.label}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
};
