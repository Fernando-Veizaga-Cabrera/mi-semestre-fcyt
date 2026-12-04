import { createBrowserRouter, Navigate } from "react-router";
import { PlanningPage } from "@/semester-planning/views/pages/PlanningPage";
import { OfferPage } from "@/academic-offer/views/pages/OfferPage";
import { SchedulesPage } from "@/schedules/views/pages/SchedulesPage";
import { TeachersPage } from "@/teachers/views/pages/TeachersPage";
import { AppLayout } from "@/shared/views/layouts/AppLayout";
import { NotFound } from "@/shared/views/pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/planificar" replace />,
      },
      {
        path: "planificar",
        element: <PlanningPage />,
      },
      {
        path: "oferta",
        element: <OfferPage />,
      },
      {
        path: "horarios",
        element: <SchedulesPage />,
      },
      {
        path: "docentes",
        element: <TeachersPage />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);
