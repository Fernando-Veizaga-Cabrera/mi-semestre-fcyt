import { Outlet } from 'react-router';
import { Breadcrumbs } from '@/shared/views/components/Breadcrumbs';
import { MobileTabBar } from '@/shared/views/components/MobileTabBar';
import { TopHeader } from '@/shared/views/components/TopHeader';

export const AppLayout = () => {
  return (
    <div className="min-h-screen bg-background">
      <TopHeader />
      <Breadcrumbs />
      <main className="mx-auto w-full px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:pb-8 2xl:px-12">
        <Outlet />
      </main>
      <MobileTabBar />
    </div>
  );
};
