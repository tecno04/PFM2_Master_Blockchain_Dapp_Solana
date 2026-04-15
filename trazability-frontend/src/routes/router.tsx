import { createBrowserRouter } from 'react-router';
import RootLayout from './layouts/RootLayout';
import ProtectedLayout from './layouts/ProtectedLayout';
import AdminProtectedLayout from './layouts/AdminProtectedLayout';
import LandingPage from './pages/LandingPage';
import RequestRolePage from './pages/RequestRolePage';
import DashboardPage from './pages/DashboardPage';
import ShipmentDetailPage from './pages/ShipmentDetailPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/request-role',
        element: <RequestRolePage />,
      },
      {
        element: <ProtectedLayout />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardPage />,
          },
          {
            path: '/dashboard/shipment/:id',
            element: <ShipmentDetailPage />,
          },
        ],
      },
      {
        element: <AdminProtectedLayout />,
        children: [
          {
            path: '/admin',
            element: <AdminDashboardPage />,
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
