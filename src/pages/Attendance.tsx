import React, { useEffect, useState } from 'react';
import { ClockIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';

type AttendanceRecord = {
  id: number;
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: 'present' | 'absent' | 'late' | 'leave';
  overtime: number;
  overtimeStart?: string;
  overtimeEnd?: string;
  notes: string;
};

const Attendance: React.FC = () => {
  const { currentUser } = useUser();
  const { hasPermission } = usePermission();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  // Remove unused loading state

  // Load data from API
  useEffect(() => {
    const fetchAttendanceData = async () => {
      try {
        const response = await apiService.getAttendance();
        setRecords(response as AttendanceRecord[]);
      } catch (error) {
        console.error('Failed to fetch attendance data:', error);
        toast.error('Không thể tải dữ liệu chấm công');
        setRecords([]);
      }
    };

    fetchAttendanceData();
  }, []);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!hasPermission('menu_attendance')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Không có quyền truy cập</h2>
          <p className="text-gray-600">Bạn không có quyền truy cập trang này.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Quản lý chấm công</h1>
          <p className="mt-2 text-gray-600">Theo dõi và quản lý chấm công nhân viên</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Bản ghi chấm công</h3>
          <p className="text-gray-600">Tổng cộng: {records.length} bản ghi</p>
          
          {records.length === 0 ? (
            <div className="text-center py-8">
              <ClockIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Chưa có dữ liệu chấm công</p>
      </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nhân viên
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phòng ban
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ngày
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Giờ vào
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Giờ ra
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trạng thái
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {records.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{record.employeeName}</div>
                          <div className="text-sm text-gray-500">{record.employeeId}</div>
                          </div>
                        </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{record.department}</div>
                        <div className="text-sm text-gray-500">{record.position}</div>
                        </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(record.date).toLocaleDateString('vi-VN')}
                        </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.checkIn || '-'}
                        </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.checkOut || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircleIcon className="w-4 h-4 mr-1" />
                          {record.status}
                  </span>
                      </td>
                </tr>
                  ))}
              </tbody>
            </table>
          </div>
          )}
            </div>
                </div>
                </div>
  );
};

export default Attendance;
