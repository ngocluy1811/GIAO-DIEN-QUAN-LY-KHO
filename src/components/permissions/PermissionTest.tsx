import React, { useState, useEffect } from 'react';
import { permissionService } from '../../services/PermissionService';

const PermissionTest: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>('');
  const [permissions, setPermissions] = useState<string[]>([]);

  const testLoadPermissions = async () => {
    setLoading(true);
    setResult('Đang test...');
    
    try {
      console.log('Testing load permissions for admin...');
      const adminPermissions = await permissionService.getRolePermissions('admin');
      console.log('Admin permissions received:', adminPermissions);
      
      setPermissions(adminPermissions);
      setResult(`✅ Load thành công: ${adminPermissions.length} quyền\n${adminPermissions.slice(0, 10).join(', ')}${adminPermissions.length > 10 ? '...' : ''}`);
    } catch (error) {
      console.error('Error in testLoadPermissions:', error);
      setResult(`❌ Lỗi load: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testSavePermissions = async () => {
    setLoading(true);
    setResult('Đang test save...');
    
    try {
      console.log('Testing save permissions...');
      // Test save với một số quyền
      const testPermissions = ['view_dashboard', 'view_warehouse', 'view_products'];
      console.log('Saving permissions:', testPermissions);
      
      const success = await permissionService.savePermissions('admin', testPermissions);
      console.log('Save result:', success);
      
      if (success) {
        setResult('✅ Save thành công!');
        // Load lại để kiểm tra
        await testLoadPermissions();
      } else {
        setResult('❌ Save thất bại!');
      }
    } catch (error) {
      console.error('Error in testSavePermissions:', error);
      setResult(`❌ Lỗi save: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Test Phân quyền</h2>
      
      <div className="space-y-4">
        <button
          onClick={testLoadPermissions}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Đang test...' : 'Test Load Permissions'}
        </button>
        
        <button
          onClick={testSavePermissions}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Đang test...' : 'Test Save Permissions'}
        </button>
      </div>
      
      <div className="mt-4">
        <h3 className="font-semibold mb-2">Kết quả:</h3>
        <pre className="bg-gray-100 p-3 rounded text-sm whitespace-pre-wrap">
          {result}
        </pre>
      </div>
      
      {permissions.length > 0 && (
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Permissions hiện tại:</h3>
          <div className="bg-gray-100 p-3 rounded text-sm">
            {permissions.map((permission, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input type="checkbox" checked={true} readOnly />
                <span>{permission}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionTest;
