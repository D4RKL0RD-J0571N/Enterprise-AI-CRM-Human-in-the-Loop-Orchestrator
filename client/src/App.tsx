import { createBrowserRouter, RouterProvider, Navigate, Outlet } from "react-router-dom";
import ChatDashboard from "./components/ChatDashboard";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { BrandingProvider } from "./context/BrandingContext";
import LoginPage from "./components/LoginPage";
import DashboardLayout from "./layouts/DashboardLayout";
import DashboardHome from "./pages/DashboardHome";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsDataLayout from "./layouts/SettingsDataLayout";
import OrganizationSettings from "./pages/settings/OrganizationSettings";
import IntelligenceSettings from "./pages/settings/IntelligenceSettings";
import ChannelsSettings from "./pages/settings/ChannelsSettings";
import SystemSettings from "./pages/settings/SystemSettings";
import ProductsPage from "./pages/ProductsPage";
import DevelopersSettingsPage from "./pages/settings/DevelopersSettingsPage";
import ClientsPage from "./pages/ClientsPage";

const ChatDashboardWrapper = () => {
  return <ChatDashboard />;
};

function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginRoute />
  },
  {
    path: "/dashboard",
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <DashboardHome /> },
          { path: "chat", element: <ChatDashboardWrapper /> },
          { path: "products", element: <ProductsPage /> },
          {
            path: "settings",
            element: <SettingsDataLayout />,
            children: [
              { index: true, element: <Navigate to="identity" replace /> },
              { path: "organization", element: <OrganizationSettings tab="organization" /> },
              { path: "intelligence", element: <IntelligenceSettings tab="intelligence" /> },
              { path: "identity", element: <OrganizationSettings tab="identity" /> },
              { path: "branding", element: <OrganizationSettings tab="branding" /> },
              { path: "behavior", element: <IntelligenceSettings tab="behavior" /> },
              { path: "advanced", element: <IntelligenceSettings tab="advanced" /> },
              { path: "datasets", element: <IntelligenceSettings tab="datasets" /> },
              { path: "sandbox", element: <IntelligenceSettings tab="sandbox" /> },
              { path: "channels", element: <ChannelsSettings /> },
              { path: "audit", element: <SystemSettings tab="audit" /> },
              { path: "developers", element: <DevelopersSettingsPage /> },
              { path: "secrets", element: <SystemSettings tab="secrets" /> },
              { path: "license", element: <SystemSettings tab="license" /> },
              { path: "snapshots", element: <SystemSettings tab="snapshots" /> },
            ]
          },
          { path: "analytics", element: <AnalyticsPage /> },
          { path: "clients", element: <ClientsPage /> },
        ]
      }
    ]
  },
  { path: "/", element: <Navigate to="/dashboard" replace /> },
  { path: "*", element: <Navigate to="/dashboard" replace /> },
]);

function LoginRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />;
}

function App() {
  return (
    <AuthProvider>
      <BrandingProvider>
        <RouterProvider router={router} />
      </BrandingProvider>
    </AuthProvider>
  );
}

export default App;
