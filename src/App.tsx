import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { BoxIcon } from 'lucide-react';
import Register from './pages/Register';
import Dashboard from './pages/DashboardWithAPI';
import WarehouseManagement from './pages/WarehouseManagement';
import ProductionManagement from './pages/ProductionManagement';
import EmployeeManagement from './pages/EmployeeManagement';
import Reports from './pages/Reports';
import Products from './pages/ProductsWithAPI';
import CategoryManagement from './pages/CategoryManagement';
import SupplierManagement from './pages/SupplierManagement';
import ProductBatchManagement from './pages/ProductBatchManagement';
import ImportExportManagement from './pages/ImportExportManagement';
import Inventory from './pages/Inventory';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import LeaveRequests from './pages/LeaveRequests';
import LeaveRequestManagement from './pages/LeaveRequestManagement';
import NotificationManagement from './pages/NotificationManagement';
import Attendance from './pages/Attendance';
import AdminPanel from './pages/AdminPanel';
import PermissionManagement from './pages/PermissionManagement';
import DashboardLayout from './components/layout/DashboardLayout';
import { UserProvider, useUser } from './context/UserContext';
import { PermissionProvider, usePermission } from './context/PermissionContext';
import LandingPage from './pages/LandingPage';
import DemoPage from './pages/DemoPage';
import { NotificationProvider } from './components/modals/NotificationSystem';
import { Toaster } from 'sonner';
import { SecurityHeaders } from './utils/security';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationSettingsProvider } from './context/NotificationSettingsContext';
import './styles/theme.css';
const ProtectedRoute = ({
  children
}: {
  children: React.ReactNode;
}) => {
  const {
    currentUser,
    isInitialized
  } = useUser();
  const {
    canUserAccessRoute
  } = usePermission();
  const location = useLocation();
  
  // Show loading while initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }
  
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }
  // Check if user can access this specific route
  const canAccess = canUserAccessRoute(location.pathname);
  // If user doesn't have permission, show access denied instead of redirecting
  if (!canAccess && location.pathname !== '/dashboard') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">You don't have permission to access this page.</p>
          <button 
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }
  // User has permission, render the children
  return <>{children}</>;
};
export function App() {
  const {
    currentUser
  } = useUser();
  
  // Use currentUser directly instead of separate isAuthenticated state
  const isAuthenticated = !!currentUser;
  
  return <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SecurityHeaders />
      <NotificationProvider>
        <Toaster position="top-right" richColors closeButton />
        {/* Add logo in the header for all authenticated pages */}
        {isAuthenticated && <div className="bg-white shadow-sm py-2 px-4 flex justify-center">
            <div className="flex items-center">
              <div className="bg-indigo-600 p-2 rounded-lg mr-2">
                <BoxIcon className="h-6 w-6 text-white" />
              </div>
              <span className="text-lg font-semibold text-gray-800">
                HDDT WMS
              </span>
            </div>
          </div>}
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/" replace />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />
          <Route path="/dashboard" element={<ProtectedRoute>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/warehouse" element={<ProtectedRoute>
                <DashboardLayout>
                  <WarehouseManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/production" element={<ProtectedRoute>
                <DashboardLayout>
                  <ProductionManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/employees" element={<ProtectedRoute>
                <DashboardLayout>
                  <EmployeeManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute>
                <DashboardLayout>
                  <Reports />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute>
                <DashboardLayout>
                  <Products />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/categories" element={<ProtectedRoute>
                <DashboardLayout>
                  <CategoryManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/suppliers" element={<ProtectedRoute>
                <DashboardLayout>
                  <SupplierManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/product-batches" element={<ProtectedRoute>
                <DashboardLayout>
                  <ProductBatchManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/import-export" element={<ProtectedRoute>
                <DashboardLayout>
                  <ImportExportManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute>
                <DashboardLayout>
                  <Inventory />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/alerts" element={<ProtectedRoute>
                <DashboardLayout>
                  <Alerts />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute>
                <DashboardLayout>
                  <Settings />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/leave-requests" element={<ProtectedRoute>
                <DashboardLayout>
                  <LeaveRequestManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute>
                <DashboardLayout>
                  <NotificationManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute>
                <DashboardLayout>
                  <Attendance />
                </DashboardLayout>
              </ProtectedRoute>} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/permission-management" element={<ProtectedRoute>
                <DashboardLayout>
                  <PermissionManagement />
                </DashboardLayout>
              </ProtectedRoute>} />
          {/* Catch all other routes and redirect to landing page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </NotificationProvider>
    </Router>;
}
// Wrapper component to provide UserContext and PermissionContext
export function AppWithUserProvider() {
  return <UserProvider>
      <PermissionProvider>
        <ThemeProvider>
          <NotificationSettingsProvider>
            <App />
          </NotificationSettingsProvider>
        </ThemeProvider>
      </PermissionProvider>
    </UserProvider>;
}
export default AppWithUserProvider;