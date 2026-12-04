import { Outlet } from "react-router";
import { Breadcrumbs } from "@/shared/views/components/Breadcrumbs";
import { MobileTabBar } from "@/shared/views/components/MobileTabBar";
import { TopHeader } from "@/shared/views/components/TopHeader";

export const AppLayout = () => {
  return (
    <div className="min-h-screen bg-background">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>
      <TopHeader />
      <Breadcrumbs />
      <main
        id="contenido"
        className="mx-auto w-full max-w-6xl px-4 py-8 pb-24 sm:px-6 lg:pb-8"
      >
        <Outlet />
      </main>
      <MobileTabBar />
    </div>
  );
};
