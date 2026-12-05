import { createBrowserRouter, Navigate } from 'react-router';
import { PlanningPage } from '@/semester-planning/views/pages/PlanningPage';
import { SemesterPlanningLayout } from '@/semester-planning/views/layouts/SemesterPlanningLayout';
import { AcademicOfferPage } from '@/academic-offer/views/pages/AcademicOfferPage';
import { SchedulesPage } from '@/schedules/views/pages/SchedulesPage';
import { TeachersPage } from '@/teachers/views/pages/TeachersPage';
import { SearchPage } from '@/global-search/views/pages/SearchPage';
import { AppLayout } from '@/shared/views/layouts/AppLayout';
import { NotFound } from '@/shared/views/pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/planificar" replace />,
      },
      {
        path: 'planificar',
        element: <SemesterPlanningLayout />,
        children: [
          {
            index: true,
            element: <PlanningPage />,
          },
          {
            path: 'materia/:subjectId',
            element: <PlanningPage />,
          },
        ],
      },
      {
        path: 'oferta',
        element: <AcademicOfferPage />,
      },
      {
        path: 'horarios',
        element: <SchedulesPage />,
      },
      {
        path: 'docentes',
        element: <TeachersPage />,
      },
      {
        path: 'docentes/:teacherId',
        element: <TeachersPage />,
      },
      {
        path: 'buscar',
        element: <SearchPage />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
]);
