import { RouterProvider } from 'react-router';
import { Toaster } from '@/shared/views/components/ui/sonner';
import { router } from './router/MainRoutes';

export const MySemesterFcyt = () => {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  );
};
