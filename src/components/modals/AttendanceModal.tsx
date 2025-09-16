import React, { useState } from 'react';
import { XIcon, Search, CheckIcon, XCircleIcon } from 'lucide-react';
interface AttendanceModalProps {
  onClose: () => void;
  attendanceRecords: any[];
  employees: any[];
}
const AttendanceModal: React.FC<AttendanceModalProps> = ({
  onClose,
  attendanceRecords,
  employees
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(attendanceRecords[0]?.date || new Date().toLocaleDateString('vi-VN'));
  // Filter employees based on search query
  const filteredEmployees = employees.filter(employee => employee.name.toLowerCase().includes(searchQuery.toLowerCase()) || employee.id.toLowerCase().includes(searchQuery.toLowerCase()));
  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800';
      case 'absent':
        return 'bg-red-100 text-red-800';
      case 'late':
        return 'bg-yellow-100 text-yellow-800';
      case 'leave':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  // Get status text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'present':
        return 'Có mặt';
      case 'absent':
        return 'Vắng mặt';
      case 'late':
        return 'Đi trễ';
      case 'leave':
        return 'Nghỉ phép';
      default:
        return 'Không xác định';
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
          <h2 className="text-lg font-semibold">Quản lý điểm danh</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center space-x-4">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày
                </label>
                <select id="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="block w-40 rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-1.5">
                  {attendanceRecords.map(record => <option key={record.date} value={record.date}>
                      {record.date}
                    </option>)}
                </select>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none h-5 w-5 text-gray-400" />
              <input type="text" placeholder="Tìm kiếm nhân viên..." className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nhân viên
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bộ phận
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tăng ca (giờ)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEmployees.map(employee => {
                const record = attendanceRecords.find(r => r.date === selectedDate)?.records.find(r => r.employeeId === employee.id);
                return <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {employee.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {employee.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {employee.department}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input type="text" className="border border-gray-300 rounded px-2 py-1 w-20 text-sm" defaultValue={record?.checkin || '--:--'} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input type="text" className="border border-gray-300 rounded px-2 py-1 w-20 text-sm" defaultValue={record?.checkout || '--:--'} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select className="border border-gray-300 rounded px-2 py-1 text-sm" defaultValue={record?.status || 'present'}>
                          <option value="present">Có mặt</option>
                          <option value="absent">Vắng mặt</option>
                          <option value="late">Đi trễ</option>
                          <option value="leave">Nghỉ phép</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input type="number" step="0.5" min="0" className="border border-gray-300 rounded px-2 py-1 w-16 text-sm" defaultValue={record?.overtime || 0} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button className="text-indigo-600 hover:text-indigo-900 mr-3">
                          Lưu
                        </button>
                      </td>
                    </tr>;
              })}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
              Đóng
            </button>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
              Lưu tất cả
            </button>
          </div>
        </div>
      </div>
    </div>;
};
export default AttendanceModal;