import { ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { getSubject, getTeacher } from '@/shared/services/academic';

const labels: Record<string, string> = {
  planificar: 'Planificar semestre',
  buscar: 'Buscar',
  oferta: 'Oferta académica',
  horarios: 'Horarios',
  docentes: 'Docentes',
};

type BreadcrumbItem = {
  path: string;
  label: string;
};

const buildBreadcrumbs = (
  pathname: string,
  search: string
): BreadcrumbItem[] => {
  const segments = pathname.split('/').filter(Boolean);

  if (segments[0] === 'planificar' && segments.length >= 3) {
    const subjectId = segments[2];

    return [
      { path: '/planificar', label: labels.planificar },
      { path: pathname, label: getSubject(subjectId)?.name ?? subjectId },
    ];
  }

  if (segments[0] === 'buscar') {
    const query = new URLSearchParams(search).get('q')?.trim();

    if (query) {
      return [
        { path: '/buscar', label: labels.buscar },
        { path: `${pathname}${search}`, label: `Resultados para “${query}”` },
      ];
    }
  }

  if (segments[0] === 'docentes' && segments.length >= 2) {
    const teacherId = segments[1];

    return [
      { path: '/docentes', label: labels.docentes },
      { path: pathname, label: getTeacher(teacherId)?.name ?? teacherId },
    ];
  }

  return segments.map((segment, index) => {
    const path = `/${segments.slice(0, index + 1).join('/')}`;

    return {
      path,
      label: labels[segment] ?? segment,
    };
  });
};

export const Breadcrumbs = () => {
  const { pathname, search } = useLocation();
  const items = buildBreadcrumbs(pathname, search);

  if (!items.length) {
    return null;
  }

  return (
    <nav
      aria-label="Migas de pan"
      className="mx-auto w-full px-4 pt-5 sm:px-6 lg:px-8 2xl:px-12"
    >
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={item.path} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 text-muted-foreground"
                />
              )}
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-medium text-foreground"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
