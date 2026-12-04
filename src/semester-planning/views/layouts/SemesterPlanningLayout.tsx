import { Outlet } from "react-router";
import { PlanningSidebar } from "@/semester-planning/views/components/PlanningSidebar";

export const SemesterPlanningLayout = () => {
  return (
    <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
      <PlanningSidebar />
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};
