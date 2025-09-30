import React, { useState, useEffect } from 'react';
import { UserIcon, UsersIcon, PlusIcon, Search, FilterIcon, CheckIcon, XIcon, ClockIcon, CalendarIcon, FileTextIcon, MailIcon, PhoneIcon, MapPinIcon, BriefcaseIcon, CheckCircleIcon, XCircleIcon, AlertCircleIcon, UserPlusIcon, DownloadIcon, RefreshCwIcon } from 'lucide-react';
import AttendanceModal from '../components/modals/AttendanceModal';
import LeaveRequestModal from '../components/modals/LeaveRequestModal';
import EmployeeFormModal from '../components/modals/EmployeeFormModal';
import { apiService } from '../services/ApiService';
import { toast } from 'sonner';
const EmployeeManagement: React.FC = () => {
  // Filter states
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  // Modal states
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showLeaveRequestModal, setShowLeaveRequestModal] = useState(false);
  const [showEmployeeFormModal, setShowEmployeeFormModal] = useState(false);
  // Selected employee state
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'details' | 'attendance' | 'leaves'>('details');
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch employees from API
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setIsLoading(true);
        const response = await apiService.getEmployees();
        setEmployees(response);
      } catch (error) {
        console.error('Failed to fetch employees:', error);
        toast.error('Không thể tải danh sách nhân viên');
        setEmployees([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  // Mock data for employees (fallback)
  const mockEmployees = [{
    id: 'NV1001',
    name: 'Nguyễn Văn A',
    department: 'Kho',
    position: 'Nhân viên kho',
    status: 'present',
    checkin: '07:55',
    checkout: '--:--',
    email: 'nguyenvana@example.com',
    phone: '0901234567',
    address: 'Số 123 Đường ABC, Quận 1, TP.HCM',
    joinDate: '01/01/2020',
    avatar: '',
    leaveBalance: 12,
    performanceRating: 4.5
  }, {
    id: 'NV1002',
    name: 'Trần Thị B',
    department: 'Kho',
    position: 'Nhân viên kho',
    status: 'late',
    checkin: '08:10',
    checkout: '--:--',
    email: 'tranthib@example.com',
    phone: '0901234568',
    address: 'Số 456 Đường XYZ, Quận 2, TP.HCM',
    joinDate: '15/03/2020',
    avatar: '',
    leaveBalance: 10,
    performanceRating: 4.2
  }, {
    id: 'NV1003',
    name: 'Lê Văn C',
    department: 'Sản xuất',
    position: 'Công nhân',
    status: 'absent',
    checkin: '--:--',
    checkout: '--:--',
    email: 'levanc@example.com',
    phone: '0901234569',
    address: 'Số 789 Đường DEF, Quận 3, TP.HCM',
    joinDate: '10/05/2020',
    avatar: '',
    leaveBalance: 8,
    performanceRating: 3.8
  }, {
    id: 'NV1004',
    name: 'Phạm Thị D',
    department: 'Sản xuất',
    position: 'Tổ trưởng',
    status: 'present',
    checkin: '07:45',
    checkout: '--:--',
    email: 'phamthid@example.com',
    phone: '0901234570',
    address: 'Số 101 Đường GHI, Quận 4, TP.HCM',
    joinDate: '05/02/2019',
    avatar: '',
    leaveBalance: 15,
    performanceRating: 4.8
  }, {
    id: 'NV1005',
    name: 'Hoàng Văn E',
    department: 'Kinh doanh',
    position: 'Nhân viên kinh doanh',
    status: 'present',
    checkin: '08:00',
    checkout: '--:--',
    email: 'hoangvane@example.com',
    phone: '0901234571',
    address: 'Số 202 Đường JKL, Quận 5, TP.HCM',
    joinDate: '20/07/2020',
    avatar: '',
    leaveBalance: 11,
    performanceRating: 4.0
  }, {
    id: 'NV1006',
    name: 'Đỗ Thị F',
    department: 'Kinh doanh',
    position: 'Nhân viên kinh doanh',
    status: 'leave',
    checkin: '--:--',
    checkout: '--:--',
    email: 'dothif@example.com',
    phone: '0901234572',
    address: 'Số 303 Đường MNO, Quận 6, TP.HCM',
    joinDate: '12/09/2020',
    avatar: '',
    leaveBalance: 7,
    performanceRating: 4.3
  }, {
    id: 'NV1007',
    name: 'Vũ Văn G',
    department: 'IT',
    position: 'Kỹ sư phần mềm',
    status: 'present',
    checkin: '08:05',
    checkout: '--:--',
    email: 'vuvang@example.com',
    phone: '0901234573',
    address: 'Số 404 Đường PQR, Quận 7, TP.HCM',
    joinDate: '08/12/2019',
    avatar: '',
    leaveBalance: 14,
    performanceRating: 4.7
  }, {
    id: 'NV1008',
    name: 'Ngô Thị H',
    department: 'Hành chính',
    position: 'Nhân viên hành chính',
    status: 'present',
    checkin: '07:50',
    checkout: '--:--',
    email: 'ngothih@example.com',
    phone: '0901234574',
    address: 'Số 505 Đường STU, Quận 8, TP.HCM',
    joinDate: '15/04/2020',
    avatar: '',
    leaveBalance: 9,
    performanceRating: 4.1
  }];
  // Mock data for leave requests
  const leaveRequests = [{
    id: 'LR001',
    employeeId: 'NV1006',
    employeeName: 'Đỗ Thị F',
    department: 'Kinh doanh',
    type: 'Nghỉ phép năm',
    startDate: '10/05/2023',
    endDate: '12/05/2023',
    days: 3,
    reason: 'Nghỉ phép cá nhân',
    status: 'approved',
    approvedBy: 'Nguyễn Minh Quản',
    approvedOn: '05/05/2023'
  }, {
    id: 'LR002',
    employeeId: 'NV1003',
    employeeName: 'Lê Văn C',
    department: 'Sản xuất',
    type: 'Nghỉ ốm',
    startDate: '10/05/2023',
    endDate: '10/05/2023',
    days: 1,
    reason: 'Bị cảm, sốt',
    status: 'approved',
    approvedBy: 'Phạm Thị D',
    approvedOn: '09/05/2023'
  }, {
    id: 'LR003',
    employeeId: 'NV1002',
    employeeName: 'Trần Thị B',
    department: 'Kho',
    type: 'Nghỉ không lương',
    startDate: '15/05/2023',
    endDate: '16/05/2023',
    days: 2,
    reason: 'Việc gia đình',
    status: 'pending',
    approvedBy: '',
    approvedOn: ''
  }];
  // Mock data for attendance records
  const attendanceRecords = [{
    date: '10/05/2023',
    records: [{
      employeeId: 'NV1001',
      name: 'Nguyễn Văn A',
      checkin: '07:55',
      checkout: '17:05',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV1002',
      name: 'Trần Thị B',
      checkin: '08:10',
      checkout: '17:00',
      status: 'late',
      overtime: 0
    }, {
      employeeId: 'NV1003',
      name: 'Lê Văn C',
      checkin: '--:--',
      checkout: '--:--',
      status: 'absent',
      overtime: 0
    }, {
      employeeId: 'NV1004',
      name: 'Phạm Thị D',
      checkin: '07:45',
      checkout: '18:30',
      status: 'present',
      overtime: 1.5
    }, {
      employeeId: 'NV1005',
      name: 'Hoàng Văn E',
      checkin: '08:00',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV1006',
      name: 'Đỗ Thị F',
      checkin: '--:--',
      checkout: '--:--',
      status: 'leave',
      overtime: 0
    }, {
      employeeId: 'NV1007',
      name: 'Vũ Văn G',
      checkin: '08:05',
      checkout: '17:15',
      status: 'present',
      overtime: 0.25
    }, {
      employeeId: 'NV1008',
      name: 'Ngô Thị H',
      checkin: '07:50',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }]
  }, {
    date: '09/05/2023',
    records: [{
      employeeId: 'NV1001',
      name: 'Nguyễn Văn A',
      checkin: '07:50',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV1002',
      name: 'Trần Thị B',
      checkin: '08:00',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV1003',
      name: 'Lê Văn C',
      checkin: '08:05',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV1004',
      name: 'Phạm Thị D',
      checkin: '07:45',
      checkout: '19:00',
      status: 'present',
      overtime: 2
    }, {
      employeeId: 'NV1005',
      name: 'Hoàng Văn E',
      checkin: '08:00',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV1006',
      name: 'Đỗ Thị F',
      checkin: '08:15',
      checkout: '17:00',
      status: 'late',
      overtime: 0
    }, {
      employeeId: 'NV1007',
      name: 'Vũ Văn G',
      checkin: '08:00',
      checkout: '18:00',
      status: 'present',
      overtime: 1
    }, {
      employeeId: 'NV1008',
      name: 'Ngô Thị H',
      checkin: '07:55',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }]
  }];
  // Filter employees based on department, status, and search query
  const filteredEmployees = employees.filter(employee => {
    if (selectedDepartment !== 'all' && employee.department !== selectedDepartment) {
      return false;
    }
    if (selectedStatus !== 'all' && employee.status !== selectedStatus) {
      return false;
    }
    if (searchQuery && !employee.name.toLowerCase().includes(searchQuery.toLowerCase()) && !employee.id.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });
  // Helper functions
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
  const getLeaveStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const getLeaveStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return 'Đã duyệt';
      case 'pending':
        return 'Đang chờ';
      case 'rejected':
        return 'Từ chối';
      default:
        return 'Không xác định';
    }
  };
  // Handle employee selection
  const handleEmployeeClick = (employee: any) => {
    setSelectedEmployee(employee);
    setViewMode('details');
  };
  // Close employee modal
  const handleCloseEmployeeModal = () => {
    setSelectedEmployee(null);
  };
  // Add new employee
  const handleAddEmployee = () => {
    setShowEmployeeFormModal(true);
  };
  // Handle attendance management
  const handleAttendanceManagement = () => {
    setShowAttendanceModal(true);
  };
  // Handle leave request management
  const handleLeaveRequestManagement = () => {
    setShowLeaveRequestModal(true);
  };
  // Export employee data
  const handleExportData = () => {
    console.log('Exporting employee data...');
  };
  return <div className="container mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Quản lý nhân viên</h1>
        <div className="flex space-x-2">
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleAddEmployee}>
            <UserPlusIcon className="h-5 w-5 mr-2" />
            Thêm nhân viên
          </button>
          <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleAttendanceManagement}>
            <ClockIcon className="h-5 w-5 mr-2" />
            Chấm công
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleLeaveRequestManagement}>
            <CalendarIcon className="h-5 w-5 mr-2" />
            Đơn xin nghỉ
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
                  Bộ phận
                </label>
                <select id="department" value={selectedDepartment} onChange={e => setSelectedDepartment(e.target.value)} className="block w-40 rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-1.5">
                  <option value="all">Tất cả</option>
                  <option value="Kho">Kho</option>
                  <option value="Sản xuất">Sản xuất</option>
                  <option value="Kinh doanh">Kinh doanh</option>
                  <option value="IT">IT</option>
                  <option value="Hành chính">Hành chính</option>
                </select>
              </div>
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái
                </label>
                <select id="status" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} className="block w-40 rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-1.5">
                  <option value="all">Tất cả</option>
                  <option value="present">Có mặt</option>
                  <option value="absent">Vắng mặt</option>
                  <option value="late">Đi trễ</option>
                  <option value="leave">Nghỉ phép</option>
                </select>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none h-5 w-5 text-gray-400" />
                <input type="text" placeholder="Tìm kiếm nhân viên..." className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <button className="bg-gray-100 text-gray-700 px-3 py-2 rounded-md flex items-center text-sm hover:bg-gray-200" onClick={handleExportData}>
                <DownloadIcon className="h-4 w-4 mr-2" />
                Xuất dữ liệu
              </button>
              <button className="bg-gray-100 text-gray-700 px-3 py-2 rounded-md flex items-center text-sm hover:bg-gray-200">
                <RefreshCwIcon className="h-4 w-4 mr-2" />
                Làm mới
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nhân viên
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bộ phận
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Chức vụ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giờ vào
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giờ ra
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tăng ca
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEmployees.map(employee => <tr key={employee.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="bg-gray-100 p-2 rounded-full">
                          <UserIcon className="h-5 w-5 text-gray-500" />
                        </div>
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
                      <div className="text-sm text-gray-900">
                        {employee.position}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(employee.status)}`}>
                        {getStatusText(employee.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {employee.checkin}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {employee.checkout}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input type="checkbox" className="form-checkbox h-5 w-5 text-indigo-600 rounded focus:ring-indigo-500" disabled={employee.status === 'absent' || employee.status === 'leave'} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button className="text-indigo-600 hover:text-indigo-900" onClick={() => handleEmployeeClick(employee)}>
                        Chi tiết
                      </button>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
          {filteredEmployees.length === 0 && <div className="text-center py-6">
              <p className="text-gray-500">Không tìm thấy nhân viên nào</p>
            </div>}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attendance Summary */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-lg font-medium">Tổng quan điểm danh hôm nay</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Có mặt</p>
                    <p className="text-2xl font-semibold text-green-700">
                      {employees.filter(e => e.status === 'present').length}
                    </p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <CheckCircleIcon className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Vắng mặt</p>
                    <p className="text-2xl font-semibold text-red-700">
                      {employees.filter(e => e.status === 'absent').length}
                    </p>
                  </div>
                  <div className="p-3 bg-red-100 rounded-full">
                    <XCircleIcon className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Đi trễ</p>
                    <p className="text-2xl font-semibold text-yellow-700">
                      {employees.filter(e => e.status === 'late').length}
                    </p>
                  </div>
                  <div className="p-3 bg-yellow-100 rounded-full">
                    <ClockIcon className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Nghỉ phép</p>
                    <p className="text-2xl font-semibold text-blue-700">
                      {employees.filter(e => e.status === 'leave').length}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <CalendarIcon className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Leave Requests */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-medium">Đơn xin nghỉ gần đây</h2>
            <button className="text-indigo-600 text-sm hover:text-indigo-800" onClick={handleLeaveRequestManagement}>
              Xem tất cả
            </button>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {leaveRequests.slice(0, 3).map(request => <div key={request.id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{request.employeeName}</div>
                      <div className="text-xs text-gray-500">
                        {request.department}
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getLeaveStatusColor(request.status)}`}>
                      {getLeaveStatusText(request.status)}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="text-sm">
                      <span className="text-gray-500">Loại nghỉ:</span>{' '}
                      {request.type}
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Thời gian:</span>{' '}
                      {request.startDate} - {request.endDate} ({request.days}{' '}
                      ngày)
                    </div>
                  </div>
                  {request.status === 'pending' && <div className="mt-2 flex justify-end space-x-2">
                      <button className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded hover:bg-green-200">
                        Duyệt
                      </button>
                      <button className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded hover:bg-red-200">
                        Từ chối
                      </button>
                    </div>}
                </div>)}
              {leaveRequests.length === 0 && <div className="text-center py-4">
                  <p className="text-gray-500">Không có đơn xin nghỉ nào</p>
                </div>}
            </div>
          </div>
        </div>
      </div>

      {/* Employee Detail Modal */}
      {selectedEmployee && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
              <h2 className="text-lg font-semibold">Thông tin nhân viên</h2>
              <button onClick={handleCloseEmployeeModal} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b">
              <button className={`px-6 py-3 font-medium text-sm ${viewMode === 'details' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setViewMode('details')}>
                Thông tin cá nhân
              </button>
              <button className={`px-6 py-3 font-medium text-sm ${viewMode === 'attendance' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setViewMode('attendance')}>
                Lịch sử chấm công
              </button>
              <button className={`px-6 py-3 font-medium text-sm ${viewMode === 'leaves' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setViewMode('leaves')}>
                Đơn xin nghỉ phép
              </button>
            </div>

            <div className="p-6">
              {/* Personal Details */}
              {viewMode === 'details' && <>
                  <div className="flex flex-col md:flex-row items-center md:items-start mb-6">
                    <div className="bg-indigo-100 p-6 rounded-full mb-4 md:mb-0 md:mr-6">
                      <UserIcon className="h-16 w-16 text-indigo-600" />
                    </div>
                    <div className="text-center md:text-left md:flex-1">
                      <h3 className="text-xl font-semibold">
                        {selectedEmployee.name}
                      </h3>
                      <p className="text-gray-500 mb-2">
                        {selectedEmployee.position} -{' '}
                        {selectedEmployee.department}
                      </p>
                      <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-3">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedEmployee.status)}`}>
                          {getStatusText(selectedEmployee.status)}
                        </span>
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded-full">
                          {selectedEmployee.leaveBalance} ngày phép còn lại
                        </span>
                        <span className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs font-semibold rounded-full">
                          Đánh giá: {selectedEmployee.performanceRating}/5
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0">
                      <button className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-md text-sm hover:bg-indigo-100">
                        Chỉnh sửa
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                        <UserIcon className="h-4 w-4 mr-2 text-indigo-600" />
                        Thông tin cá nhân
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-start">
                          <MailIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                          <div>
                            <div className="text-sm font-medium">Email</div>
                            <div className="text-sm text-gray-500">
                              {selectedEmployee.email}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <PhoneIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                          <div>
                            <div className="text-sm font-medium">
                              Số điện thoại
                            </div>
                            <div className="text-sm text-gray-500">
                              {selectedEmployee.phone}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <MapPinIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                          <div>
                            <div className="text-sm font-medium">Địa chỉ</div>
                            <div className="text-sm text-gray-500">
                              {selectedEmployee.address}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <CalendarIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                          <div>
                            <div className="text-sm font-medium">
                              Ngày vào làm
                            </div>
                            <div className="text-sm text-gray-500">
                              {selectedEmployee.joinDate}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                        <BriefcaseIcon className="h-4 w-4 mr-2 text-indigo-600" />
                        Thông tin công việc
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Mã nhân viên:
                          </span>
                          <span className="text-sm font-medium">
                            {selectedEmployee.id}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Bộ phận:
                          </span>
                          <span className="text-sm font-medium">
                            {selectedEmployee.department}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Chức vụ:
                          </span>
                          <span className="text-sm font-medium">
                            {selectedEmployee.position}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Quản lý trực tiếp:
                          </span>
                          <span className="text-sm font-medium">
                            Nguyễn Minh Quản
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Ngày phép còn lại:
                          </span>
                          <span className="text-sm font-medium">
                            {selectedEmployee.leaveBalance} ngày
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 flex space-x-3">
                    <button className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700">
                      Cập nhật thông tin
                    </button>
                    <button className="flex-1 bg-white border border-gray-300 py-2 px-4 rounded text-gray-700 hover:bg-gray-50">
                      Xem lịch sử
                    </button>
                  </div>
                </>}

              {/* Attendance History */}
              {viewMode === 'attendance' && <>
                  <div className="mb-4 flex justify-between items-center">
                    <h3 className="text-lg font-medium">Lịch sử chấm công</h3>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-md text-sm hover:bg-indigo-100">
                        Tháng này
                      </button>
                      <button className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50">
                        Xuất báo cáo
                      </button>
                    </div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Ngày
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Giờ vào
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Giờ ra
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Trạng thái
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tăng ca (giờ)
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Ghi chú
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {attendanceRecords.map(day => {
                    const record = day.records.find(r => r.employeeId === selectedEmployee.id);
                    if (!record) return null;
                    return <tr key={day.date}>
                              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                {day.date}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {record.checkin}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {record.checkout}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(record.status)}`}>
                                  {getStatusText(record.status)}
                                </span>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {record.overtime > 0 ? record.overtime : '-'}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {record.status === 'late' ? 'Đi trễ 10 phút' : ''}
                                {record.status === 'absent' ? 'Nghỉ ốm' : ''}
                                {record.status === 'leave' ? 'Nghỉ phép được duyệt' : ''}
                              </td>
                            </tr>;
                  })}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-800 mb-3">
                      Thống kê tháng này
                    </h4>
                    <div className="grid grid-cols-4 gap-4">
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="text-sm text-gray-500">
                          Ngày làm việc
                        </div>
                        <div className="text-lg font-medium">18/22</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="text-sm text-gray-500">Đi trễ</div>
                        <div className="text-lg font-medium">2 lần</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="text-sm text-gray-500">Nghỉ phép</div>
                        <div className="text-lg font-medium">2 ngày</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="text-sm text-gray-500">Tăng ca</div>
                        <div className="text-lg font-medium">3.5 giờ</div>
                      </div>
                    </div>
                  </div>
                </>}

              {/* Leave Requests */}
              {viewMode === 'leaves' && <>
                  <div className="mb-4 flex justify-between items-center">
                    <h3 className="text-lg font-medium">Đơn xin nghỉ phép</h3>
                    <button className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700">
                      Tạo đơn xin nghỉ
                    </button>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Mã đơn
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Loại nghỉ
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Thời gian
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Số ngày
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Trạng thái
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Người duyệt
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {leaveRequests.filter(request => request.employeeId === selectedEmployee.id).map(request => <tr key={request.id}>
                              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                {request.id}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {request.type}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {request.startDate} - {request.endDate}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {request.days}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getLeaveStatusColor(request.status)}`}>
                                  {getLeaveStatusText(request.status)}
                                </span>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {request.approvedBy || '-'}
                              </td>
                            </tr>)}
                        {/* Example of no records */}
                        {leaveRequests.filter(request => request.employeeId === selectedEmployee.id).length === 0 && <tr>
                            <td colSpan={6} className="px-4 py-4 text-center text-sm text-gray-500">
                              Không có đơn xin nghỉ nào
                            </td>
                          </tr>}
                      </tbody>
                    </table>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <h4 className="font-medium text-blue-800 mb-2">
                      Thông tin nghỉ phép
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div className="text-sm text-blue-600">
                          Tổng ngày phép năm
                        </div>
                        <div className="text-lg font-medium">12 ngày</div>
                      </div>
                      <div>
                        <div className="text-sm text-blue-600">Đã sử dụng</div>
                        <div className="text-lg font-medium">
                          {12 - selectedEmployee.leaveBalance} ngày
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-blue-600">Còn lại</div>
                        <div className="text-lg font-medium">
                          {selectedEmployee.leaveBalance} ngày
                        </div>
                      </div>
                    </div>
                  </div>
                </>}
            </div>
          </div>
        </div>}

      {/* Attendance Modal */}
      {showAttendanceModal && <AttendanceModal onClose={() => setShowAttendanceModal(false)} attendanceRecords={attendanceRecords} employees={employees} />}

      {/* Leave Request Modal */}
      {showLeaveRequestModal && <LeaveRequestModal onClose={() => setShowLeaveRequestModal(false)} leaveRequests={leaveRequests} employees={employees} />}

      {/* Employee Form Modal */}
      {showEmployeeFormModal && <EmployeeFormModal onClose={() => setShowEmployeeFormModal(false)} onSave={employee => {
      console.log('Saved employee:', employee);
      setShowEmployeeFormModal(false);
    }} />}
    </div>;
};
export default EmployeeManagement;