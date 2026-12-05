import { ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { getSubject, getTeacher } from '@/shared/services/academic';
import { pageShell } from '@/shared/views/layouts/shell';

const labels: Record<string, string> = {
  planificar: 'Planificar semestre',
  materia: 'Materia',
  revisar: 'Revisar',
  buscar: 'Buscar',
  oferta: 'Oferta académica',
  horarios: 'Horarios',
  docentes: 'Docentes',
};

type BreadcrumbPart = {
  segment: string;
  path: string;
  label?: string;
};

export const Breadcrumbs = () => {
  const { pathname, search } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (!segments.length) {
    return null;
  }

  const searchQuery =
    segments[0] === 'buscar'
      ? (new URLSearchParams(search).get('q')?.trim() ?? '')
      : '';
  const isSearchResults = segments[0] === 'buscar' && Boolean(searchQuery);
  const isSubjectRoute =
    segments[0] === 'planificar' &&
    segments[1] === 'materia' &&
    segments.length >= 3;
  const parts: BreadcrumbPart[] = isSubjectRoute
    ? [
        { segment: segments[0], path: '/planificar' },
        { segment: segments[2], path: pathname },
      ]
    : isSearchResults
      ? [
          { segment: 'buscar', path: '/buscar' },
          {
            segment: searchQuery,
            path: `${pathname}?${search}`,
            label: `Resultados para “${searchQuery}”`,
          },
        ]
      : segments.map((segment, index) => ({
          segment,
          path: `/${segments.slice(0, index + 1).join('/')}`,
        }));

  return (
    <nav aria-label="Migas de pan" className={`${pageShell} pt-5`}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {parts.map(({ segment, path, label: customLabel }, index) => {
          const label =
            customLabel ??
            labels[segment] ??
            (isSubjectRoute && index === 1
              ? (getSubject(segment)?.name ?? segment)
              : segments[0] === 'docentes' && index === 1
                ? (getTeacher(segment)?.name ?? segment)
                : segment);
          const isLast = index === parts.length - 1;

          return (
            <li key={path} className="flex items-center gap-1.5">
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
                  {label}
                </span>
              ) : (
                <Link
                  to={path}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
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
