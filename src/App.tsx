import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { BoxIcon } from 'lucide-react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import WarehouseManagement from './pages/WarehouseManagement';
import ProductionManagement from './pages/ProductionManagement';
import EmployeeManagement from './pages/EmployeeManagement';
import Reports from './pages/Reports';
import Products from './pages/Products';
import Inventory from './pages/Inventory';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import LeaveRequests from './pages/LeaveRequests';
import NotificationManagement from './pages/NotificationManagement';
import Attendance from './pages/Attendance';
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
    currentUser
  } = useUser();
  const {
    canUserAccessRoute
  } = usePermission();
  const location = useLocation();
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }
  // Check if user can access this specific route
  const canAccess = canUserAccessRoute(location.pathname);
  // If user doesn't have permission, redirect to dashboard
  if (!canAccess && location.pathname !== '/dashboard') {
    return <Navigate to="/dashboard" replace />;
  }
  // User has permission, render the children
  return <>{children}</>;
};
export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const {
    currentUser,
    setCurrentUser,
    setRole
  } = useUser();
  const {
    addUser,
    users
  } = usePermission();
  // Check if user is already authenticated
  useEffect(() => {
    if (currentUser) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, [currentUser]);
  // Mock login function - in a real app, this would validate against a backend
  const handleLogin = (username: string, password: string, role: string) => {
    // For demo purposes, any login will work
    const user = {
      username,
      role
    };
    setCurrentUser(user);
    setRole(role);
    setIsAuthenticated(true);
    // Add the user to the permission system if they don't already exist
    const existingUser = users.find(u => u.username === username);
    if (!existingUser) {
      // Create a new user in the permission system
      addUser({
        username,
        fullName: username,
        role: role,
        department: 'General',
        status: 'active',
        isActive: true
      });
    }
    return user;
  };
  return <Router>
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
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} isAuthenticated={isAuthenticated} />} />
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
                  <LeaveRequests />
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