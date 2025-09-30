import React, { useState } from 'react';
import { apiService } from '../services/ApiService';
import { toast } from 'sonner';

const AdminPanel: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [dbStatus, setDbStatus] = useState<string>('');
  const [adminData, setAdminData] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    companyAddress: '',
    companyPhone: '',
    companyEmail: ''
  });

  const testDatabase = async () => {
    setIsLoading(true);
    try {
      await apiService.testDatabase();
      setDbStatus('Database connection successful!');
      toast.success('Database connection test passed');
    } catch (error) {
      setDbStatus('Database connection failed!');
      toast.error('Database connection test failed');
      console.error('Database test error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createAdmin = async () => {
    console.log('🔐 Create Admin clicked');
    console.log('📝 Current adminData:', adminData);
    
    // Validate required fields
    if (!adminData.username || !adminData.password) {
      console.log('❌ Validation failed: Username or password missing');
      toast.error('Username and password are required!');
      return;
    }

    console.log('✅ Validation passed, sending request...');
    setIsLoading(true);
    try {
      console.log('🔐 Creating admin with data:', adminData);
      const response = await apiService.createAdmin(adminData);
      toast.success('Admin user created successfully!');
      console.log('✅ Create admin response:', response);
      
      // Reset form after successful creation
      setAdminData({
        username: '',
        password: '',
        fullName: '',
        email: '',
        phone: '',
        companyName: '',
        companyAddress: '',
        companyPhone: '',
        companyEmail: ''
      });
    } catch (error) {
      toast.error('Failed to create admin user');
      console.error('❌ Create admin error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetDatabase = async () => {
    console.log('🔄 Reset Database clicked');
    console.log('📝 Current adminData:', adminData);
    
    // Validate required fields
    if (!adminData.username || !adminData.password) {
      console.log('❌ Validation failed: Username or password missing');
      toast.error('Username and password are required for database reset!');
      return;
    }

    console.log('✅ Validation passed, sending reset request...');
    setIsLoading(true);
    try {
      console.log('🔄 Resetting database with data:', adminData);
      const response = await apiService.resetDatabase(adminData);
      toast.success('Database reset successfully!');
      console.log('✅ Reset database response:', response);
    } catch (error) {
      toast.error('Failed to reset database');
      console.error('❌ Reset database error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkAdmin = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.checkAdmin() as any;
      console.log('Check admin response:', response);
      if (response.exists) {
        toast.success(`Admin user found: ${response.username} (${response.role})`);
        if (response.lockoutEnd) {
          toast.warning(`Account is locked until: ${new Date(response.lockoutEnd).toLocaleString()}`);
        }
        if (response.failedLoginAttempts > 0) {
          toast.warning(`Failed login attempts: ${response.failedLoginAttempts}`);
        }
      } else {
        toast.warning('Admin user not found');
      }
    } catch (error) {
      toast.error('Failed to check admin user');
      console.error('Check admin error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const unlockAdmin = async () => {
    setIsLoading(true);
    try {
      await apiService.unlockAdmin();
      toast.success('Admin user unlocked successfully!');
      console.log('Unlock admin successful');
    } catch (error) {
      toast.error('Failed to unlock admin user');
      console.error('Unlock admin error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Panel</h1>
        
        {/* Database Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Database Status</h2>
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={testDatabase}
              disabled={isLoading}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {isLoading ? 'Testing...' : 'Test Database Connection'}
            </button>
            <button
              onClick={checkAdmin}
              disabled={isLoading}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
            >
              {isLoading ? 'Checking...' : 'Check Admin User'}
            </button>
            <button
              onClick={unlockAdmin}
              disabled={isLoading}
              className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 disabled:opacity-50"
            >
              {isLoading ? 'Unlocking...' : 'Unlock Admin User'}
            </button>
            {dbStatus && (
              <span className={`px-3 py-1 rounded text-sm ${
                dbStatus.includes('successful') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {dbStatus}
              </span>
            )}
          </div>
        </div>

        {/* Admin Creation Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Create Admin User</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={adminData.username}
                onChange={(e) => setAdminData({...adminData, username: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={adminData.password}
                onChange={(e) => setAdminData({...adminData, password: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter password"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={adminData.fullName}
                onChange={(e) => setAdminData({...adminData, fullName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={adminData.email}
                onChange={(e) => setAdminData({...adminData, email: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="text"
                value={adminData.phone}
                onChange={(e) => setAdminData({...adminData, phone: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
              <input
                type="text"
                value={adminData.companyName}
                onChange={(e) => setAdminData({...adminData, companyName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Address</label>
              <input
                type="text"
                value={adminData.companyAddress}
                onChange={(e) => setAdminData({...adminData, companyAddress: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Phone</label>
              <input
                type="text"
                value={adminData.companyPhone}
                onChange={(e) => setAdminData({...adminData, companyPhone: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Email</label>
              <input
                type="email"
                value={adminData.companyEmail}
                onChange={(e) => setAdminData({...adminData, companyEmail: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="mt-4 flex space-x-4">
            <button
              onClick={createAdmin}
              disabled={isLoading}
              className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 disabled:opacity-50"
            >
              {isLoading ? 'Creating...' : 'Create Admin'}
            </button>
            <button
              onClick={resetDatabase}
              disabled={isLoading}
              className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600 disabled:opacity-50"
            >
              {isLoading ? 'Resetting...' : 'Reset Database & Create Admin'}
            </button>
          </div>
        </div>

        {/* API Endpoints Info */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">API Endpoints</h2>
          <div className="space-y-2 text-sm">
            <div><strong>Base URL:</strong> http://localhost:5187/api</div>
            <div><strong>Test DB:</strong> GET /auth/test-db</div>
            <div><strong>Create Admin:</strong> POST /auth/create-admin</div>
            <div><strong>Reset DB:</strong> POST /auth/reset-database</div>
            <div><strong>Login:</strong> POST /auth/login</div>
            <div><strong>Register:</strong> POST /auth/register</div>
            <div><strong>Dashboard Stats:</strong> GET /dashboard/stats</div>
            <div><strong>Products:</strong> GET /products</div>
            <div><strong>Warehouses:</strong> GET /warehouses</div>
            <div><strong>Roles:</strong> GET /permission/roles</div>
            <div><strong>Permissions:</strong> GET /permission/permissions</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
