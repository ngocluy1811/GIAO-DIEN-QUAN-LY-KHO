import React, { useEffect, useState } from 'react';
import { ClockIcon, UsersIcon, CalendarIcon, CheckCircleIcon, XCircleIcon, AlertCircleIcon, FilterIcon, SearchIcon, RefreshCwIcon, UserIcon, DownloadIcon, PlusIcon, XIcon, ClipboardCheckIcon, ClipboardIcon, MailIcon, PhoneIcon, MapPinIcon, BriefcaseIcon, FileTextIcon, CheckIcon, AlertTriangleIcon, ListIcon, UserPlusIcon } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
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
  notes?: string;
};
type Employee = {
  id: string;
  name: string;
  department: string;
  position: string;
  status: string;
  checkin: string;
  checkout: string;
  email: string;
  phone: string;
  address: string;
  joinDate: string;
  avatar: string;
  leaveBalance: number;
  performanceRating: number;
};
type LeaveRequest = {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: string;
  approvedBy: string;
  approvedOn: string;
};
const Attendance: React.FC = () => {
  const {
    currentUser
  } = useUser();
  const {
    hasPermission
  } = usePermission();
  // Check if user has permission to access this page
  if (!hasPermission('view_attendance')) {
    return <Navigate to="/dashboard" replace />;
  }
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showNewAttendanceModal, setShowNewAttendanceModal] = useState(false);
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showEmployeeDetailModal, setShowEmployeeDetailModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [viewMode, setViewMode] = useState<'details' | 'attendance' | 'leaves'>('details');
  // New state for attendance management view
  const [showAttendanceManagementView, setShowAttendanceManagementView] = useState(false);
  const [showEmployeeListView, setShowEmployeeListView] = useState(false);
  const [activeTab, setActiveTab] = useState<'records' | 'management' | 'employees'>('records');
  // Load mock data
  useEffect(() => {
    // Generate mock data
    const mockRecords: AttendanceRecord[] = [{
      id: 1001,
      employeeId: 'NV001',
      employeeName: 'Nguyễn Văn A',
      department: 'Kho hàng',
      position: 'Nhân viên kho',
      date: '2023-06-15',
      checkIn: '07:55',
      checkOut: '17:05',
      status: 'present',
      overtime: 0,
      notes: ''
    }, {
      id: 1002,
      employeeId: 'NV002',
      employeeName: 'Trần Thị B',
      department: 'Kho hàng',
      position: 'Nhân viên kho',
      date: '2023-06-15',
      checkIn: '08:10',
      checkOut: '17:00',
      status: 'late',
      overtime: 0,
      notes: 'Đi trễ 10 phút'
    }, {
      id: 1003,
      employeeId: 'NV003',
      employeeName: 'Lê Văn C',
      department: 'Sản xuất',
      position: 'Công nhân',
      date: '2023-06-15',
      checkIn: '',
      checkOut: '',
      status: 'absent',
      overtime: 0,
      notes: 'Nghỉ ốm, có đơn xin phép'
    }, {
      id: 1004,
      employeeId: 'NV004',
      employeeName: 'Phạm Thị D',
      department: 'Sản xuất',
      position: 'Tổ trưởng',
      date: '2023-06-15',
      checkIn: '07:45',
      checkOut: '18:30',
      status: 'present',
      overtime: 1.5,
      overtimeStart: '17:00',
      overtimeEnd: '18:30',
      notes: 'Tăng ca 1.5 giờ'
    }, {
      id: 1005,
      employeeId: 'NV005',
      employeeName: 'Hoàng Văn E',
      department: 'Kinh doanh',
      position: 'Nhân viên kinh doanh',
      date: '2023-06-15',
      checkIn: '08:00',
      checkOut: '17:00',
      status: 'present',
      overtime: 0,
      notes: ''
    }, {
      id: 1006,
      employeeId: 'NV006',
      employeeName: 'Đỗ Thị F',
      department: 'Kinh doanh',
      position: 'Nhân viên kinh doanh',
      date: '2023-06-15',
      checkIn: '',
      checkOut: '',
      status: 'leave',
      overtime: 0,
      notes: 'Nghỉ phép được duyệt'
    }, {
      id: 1007,
      employeeId: 'NV007',
      employeeName: 'Vũ Văn G',
      department: 'IT',
      position: 'Kỹ sư phần mềm',
      date: '2023-06-15',
      checkIn: '08:05',
      checkOut: '17:15',
      status: 'present',
      overtime: 0.25,
      overtimeStart: '17:00',
      overtimeEnd: '17:15',
      notes: ''
    }, {
      id: 1008,
      employeeId: 'NV008',
      employeeName: 'Ngô Thị H',
      department: 'Hành chính',
      position: 'Nhân viên hành chính',
      date: '2023-06-15',
      checkIn: '07:50',
      checkOut: '17:00',
      status: 'present',
      overtime: 0,
      notes: ''
    }];
    setRecords(mockRecords);
  }, []);
  // Mock employees data for detail view
  const employees: Employee[] = [{
    id: 'NV001',
    name: 'Nguyễn Văn A',
    department: 'Kho hàng',
    position: 'Nhân viên kho',
    status: 'present',
    checkin: '07:55',
    checkout: '17:05',
    email: 'nguyenvana@example.com',
    phone: '0901234567',
    address: 'Số 123 Đường ABC, Quận 1, TP.HCM',
    joinDate: '01/01/2020',
    avatar: '',
    leaveBalance: 12,
    performanceRating: 4.5
  }, {
    id: 'NV002',
    name: 'Trần Thị B',
    department: 'Kho hàng',
    position: 'Nhân viên kho',
    status: 'late',
    checkin: '08:10',
    checkout: '17:00',
    email: 'tranthib@example.com',
    phone: '0901234568',
    address: 'Số 456 Đường XYZ, Quận 2, TP.HCM',
    joinDate: '15/03/2020',
    avatar: '',
    leaveBalance: 10,
    performanceRating: 4.2
  }, {
    id: 'NV003',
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
    id: 'NV004',
    name: 'Phạm Thị D',
    department: 'Sản xuất',
    position: 'Tổ trưởng',
    status: 'present',
    checkin: '07:45',
    checkout: '18:30',
    email: 'phamthid@example.com',
    phone: '0901234570',
    address: 'Số 101 Đường GHI, Quận 4, TP.HCM',
    joinDate: '05/02/2019',
    avatar: '',
    leaveBalance: 15,
    performanceRating: 4.8
  }, {
    id: 'NV005',
    name: 'Hoàng Văn E',
    department: 'Kinh doanh',
    position: 'Nhân viên kinh doanh',
    status: 'present',
    checkin: '08:00',
    checkout: '17:00',
    email: 'hoangvane@example.com',
    phone: '0901234571',
    address: 'Số 202 Đường JKL, Quận 5, TP.HCM',
    joinDate: '20/07/2020',
    avatar: '',
    leaveBalance: 11,
    performanceRating: 4.0
  }, {
    id: 'NV006',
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
    id: 'NV007',
    name: 'Vũ Văn G',
    department: 'IT',
    position: 'Kỹ sư phần mềm',
    status: 'present',
    checkin: '08:05',
    checkout: '17:15',
    email: 'vuvang@example.com',
    phone: '0901234573',
    address: 'Số 404 Đường PQR, Quận 7, TP.HCM',
    joinDate: '08/12/2019',
    avatar: '',
    leaveBalance: 14,
    performanceRating: 4.7
  }, {
    id: 'NV008',
    name: 'Ngô Thị H',
    department: 'Hành chính',
    position: 'Nhân viên hành chính',
    status: 'present',
    checkin: '07:50',
    checkout: '17:00',
    email: 'ngothih@example.com',
    phone: '0901234574',
    address: 'Số 505 Đường STU, Quận 8, TP.HCM',
    joinDate: '15/04/2020',
    avatar: '',
    leaveBalance: 9,
    performanceRating: 4.1
  }];
  // Mock data for leave requests
  const leaveRequests: LeaveRequest[] = [{
    id: 'LR001',
    employeeId: 'NV006',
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
    employeeId: 'NV003',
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
    employeeId: 'NV002',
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
  const attendanceHistory = [{
    date: '10/05/2023',
    records: [{
      employeeId: 'NV001',
      name: 'Nguyễn Văn A',
      checkin: '07:55',
      checkout: '17:05',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV002',
      name: 'Trần Thị B',
      checkin: '08:10',
      checkout: '17:00',
      status: 'late',
      overtime: 0
    }, {
      employeeId: 'NV003',
      name: 'Lê Văn C',
      checkin: '--:--',
      checkout: '--:--',
      status: 'absent',
      overtime: 0
    }, {
      employeeId: 'NV004',
      name: 'Phạm Thị D',
      checkin: '07:45',
      checkout: '18:30',
      status: 'present',
      overtime: 1.5
    }]
  }, {
    date: '09/05/2023',
    records: [{
      employeeId: 'NV001',
      name: 'Nguyễn Văn A',
      checkin: '07:50',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV002',
      name: 'Trần Thị B',
      checkin: '08:00',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV003',
      name: 'Lê Văn C',
      checkin: '08:05',
      checkout: '17:00',
      status: 'present',
      overtime: 0
    }, {
      employeeId: 'NV004',
      name: 'Phạm Thị D',
      checkin: '07:45',
      checkout: '19:00',
      status: 'present',
      overtime: 2
    }]
  }];
  // Filter records based on department, status, date, and search query
  const filteredRecords = records.filter(record => {
    // Filter by department
    if (filterDepartment !== 'all' && record.department !== filterDepartment) {
      return false;
    }
    // Filter by status
    if (filterStatus !== 'all' && record.status !== filterStatus) {
      return false;
    }
    // Filter by date
    if (filterDate && record.date !== filterDate) {
      return false;
    }
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return record.employeeName.toLowerCase().includes(query) || record.employeeId.toLowerCase().includes(query) || record.department.toLowerCase().includes(query);
    }
    return true;
  });
  // Handle view record details
  const handleViewRecord = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    setShowAttendanceModal(true);
  };
  // Handle edit record
  const handleEditRecord = (record: AttendanceRecord) => {
    if (!hasPermission('edit_attendance')) {
      showNotification('error', 'Bạn không có quyền chỉnh sửa bản ghi chấm công!');
      return;
    }
    setSelectedRecord(record);
    setShowEditModal(true);
  };
  // Handle new attendance record
  const handleNewAttendance = () => {
    if (!hasPermission('create_attendance')) {
      showNotification('error', 'Bạn không có quyền tạo bản ghi chấm công!');
      return;
    }
    setShowNewAttendanceModal(true);
  };
  // Handle delete record
  const handleDeleteRecord = (id: number) => {
    if (!hasPermission('delete_attendance')) {
      showNotification('error', 'Bạn không có quyền xóa bản ghi chấm công!');
      return;
    }
    if (confirm('Bạn có chắc chắn muốn xóa bản ghi này?')) {
      setRecords(prevRecords => prevRecords.filter(record => record.id !== id));
      showNotification('success', 'Đã xóa bản ghi chấm công thành công!');
    }
  };
  // Handle export data
  const handleExportData = () => {
    if (!hasPermission('export_attendance')) {
      showNotification('error', 'Bạn không có quyền xuất dữ liệu chấm công!');
      return;
    }
    showNotification('success', 'Đã xuất dữ liệu chấm công thành công!');
  };
  // Handle view employee details
  const handleViewEmployeeDetails = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (employee) {
      setSelectedEmployee(employee);
      setViewMode('details');
      setShowEmployeeDetailModal(true);
    }
  };
  // Show notification
  const showNotification = (type: 'success' | 'error' | 'warning' | 'info', message: string) => {
    switch (type) {
      case 'success':
        toast.success(message, {
          position: 'top-right',
          duration: 3000,
          icon: <CheckCircleIcon className="h-5 w-5" />,
          className: 'bg-green-50 border border-green-200 text-green-800'
        });
        break;
      case 'error':
        toast.error(message, {
          position: 'top-right',
          duration: 3000,
          icon: <XCircleIcon className="h-5 w-5" />,
          className: 'bg-red-50 border border-red-200 text-red-800'
        });
        break;
      case 'warning':
        toast.warning(message, {
          position: 'top-right',
          duration: 3000,
          icon: <AlertTriangleIcon className="h-5 w-5" />,
          className: 'bg-yellow-50 border border-yellow-200 text-yellow-800'
        });
        break;
      case 'info':
        toast.info(message, {
          position: 'top-right',
          duration: 3000,
          icon: <AlertCircleIcon className="h-5 w-5" />,
          className: 'bg-blue-50 border border-blue-200 text-blue-800'
        });
        break;
    }
  };
  // Handle save new attendance
  const handleSaveNewAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const employeeId = formData.get('employeeId') as string;
    const employeeName = formData.get('employeeName') as string;
    const department = formData.get('department') as string;
    const position = formData.get('position') as string;
    const date = formData.get('date') as string;
    const checkIn = formData.get('checkIn') as string;
    const checkOut = formData.get('checkOut') as string;
    const status = formData.get('status') as 'present' | 'absent' | 'late' | 'leave';
    const overtimeStart = formData.get('overtimeStart') as string;
    const overtimeEnd = formData.get('overtimeEnd') as string;
    // Calculate overtime hours
    let overtime = 0;
    if (overtimeStart && overtimeEnd) {
      const startParts = overtimeStart.split(':').map(Number);
      const endParts = overtimeEnd.split(':').map(Number);
      const startMinutes = startParts[0] * 60 + startParts[1];
      const endMinutes = endParts[0] * 60 + endParts[1];
      overtime = parseFloat(((endMinutes - startMinutes) / 60).toFixed(2));
    }
    const notes = formData.get('notes') as string;
    const newRecord: AttendanceRecord = {
      id: Math.max(...records.map(r => r.id), 0) + 1,
      employeeId,
      employeeName,
      department,
      position,
      date,
      checkIn,
      checkOut,
      status,
      overtime,
      overtimeStart: overtimeStart || undefined,
      overtimeEnd: overtimeEnd || undefined,
      notes
    };
    setRecords([...records, newRecord]);
    setShowNewAttendanceModal(false);
    showNotification('success', 'Đã thêm bản ghi chấm công thành công!');
  };
  // Handle update attendance
  const handleUpdateAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const date = formData.get('date') as string;
    const checkIn = formData.get('checkIn') as string;
    const checkOut = formData.get('checkOut') as string;
    const status = formData.get('status') as 'present' | 'absent' | 'late' | 'leave';
    const overtimeStart = formData.get('overtimeStart') as string;
    const overtimeEnd = formData.get('overtimeEnd') as string;
    // Calculate overtime hours
    let overtime = 0;
    if (overtimeStart && overtimeEnd) {
      const startParts = overtimeStart.split(':').map(Number);
      const endParts = overtimeEnd.split(':').map(Number);
      const startMinutes = startParts[0] * 60 + startParts[1];
      const endMinutes = endParts[0] * 60 + endParts[1];
      overtime = parseFloat(((endMinutes - startMinutes) / 60).toFixed(2));
    }
    const notes = formData.get('notes') as string;
    // Update record
    setRecords(records.map(record => record.id === selectedRecord.id ? {
      ...record,
      date,
      checkIn,
      checkOut,
      status,
      overtime,
      overtimeStart: overtimeStart || undefined,
      overtimeEnd: overtimeEnd || undefined,
      notes
    } : record));
    setShowEditModal(false);
    showNotification('success', 'Đã cập nhật bản ghi chấm công thành công!');
  };
  // Handle mass attendance update
  const handleMassAttendanceUpdate = () => {
    showNotification('success', 'Đã cập nhật điểm danh hàng loạt thành công!');
  };
  // Get status badge color
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Có mặt
          </span>;
      case 'absent':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircleIcon className="w-3 h-3 mr-1" />
            Vắng mặt
          </span>;
      case 'late':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <AlertCircleIcon className="w-3 h-3 mr-1" />
            Đi trễ
          </span>;
      case 'leave':
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <CalendarIcon className="w-3 h-3 mr-1" />
            Nghỉ phép
          </span>;
    }
  };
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
  // List of employees for dropdown
  const employeesList = [{
    id: 'NV001',
    name: 'Nguyễn Văn A',
    department: 'Kho hàng',
    position: 'Nhân viên kho'
  }, {
    id: 'NV002',
    name: 'Trần Thị B',
    department: 'Kho hàng',
    position: 'Nhân viên kho'
  }, {
    id: 'NV003',
    name: 'Lê Văn C',
    department: 'Sản xuất',
    position: 'Công nhân'
  }, {
    id: 'NV004',
    name: 'Phạm Thị D',
    department: 'Sản xuất',
    position: 'Tổ trưởng'
  }, {
    id: 'NV005',
    name: 'Hoàng Văn E',
    department: 'Kinh doanh',
    position: 'Nhân viên kinh doanh'
  }, {
    id: 'NV006',
    name: 'Đỗ Thị F',
    department: 'Kinh doanh',
    position: 'Nhân viên kinh doanh'
  }, {
    id: 'NV007',
    name: 'Vũ Văn G',
    department: 'IT',
    position: 'Kỹ sư phần mềm'
  }, {
    id: 'NV008',
    name: 'Ngô Thị H',
    department: 'Hành chính',
    position: 'Nhân viên hành chính'
  }];
  return <div className="w-full px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Quản lý chấm công</h1>
        <div className="flex space-x-2">
          {hasPermission('create_attendance') && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleNewAttendance}>
              <PlusIcon className="h-5 w-5 mr-2" />
              Thêm bản ghi
            </button>}
          {hasPermission('export_attendance') && <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleExportData}>
              <DownloadIcon className="h-5 w-5 mr-2" />
              Xuất dữ liệu
            </button>}
        </div>
      </div>
      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="flex border-b">
          <button className={`flex items-center px-6 py-3 font-medium text-sm ${activeTab === 'records' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('records')}>
            <ClipboardCheckIcon className="h-4 w-4 mr-2" />
            Bản ghi chấm công
          </button>
          <button className={`flex items-center px-6 py-3 font-medium text-sm ${activeTab === 'management' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('management')}>
            <ClockIcon className="h-4 w-4 mr-2" />
            Quản lý điểm danh
          </button>
          <button className={`flex items-center px-6 py-3 font-medium text-sm ${activeTab === 'employees' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('employees')}>
            <UsersIcon className="h-4 w-4 mr-2" />
            Danh sách nhân viên
          </button>
        </div>
      </div>
      {/* Filters and Search - Show on all tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-4 border-b">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bộ phận:
                </label>
                <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filterDepartment} onChange={e => setFilterDepartment(e.target.value)}>
                  <option value="all">Tất cả</option>
                  <option value="Kho hàng">Kho hàng</option>
                  <option value="Sản xuất">Sản xuất</option>
                  <option value="Kinh doanh">Kinh doanh</option>
                  <option value="IT">IT</option>
                  <option value="Hành chính">Hành chính</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái:
                </label>
                <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="all">Tất cả</option>
                  <option value="present">Có mặt</option>
                  <option value="absent">Vắng mặt</option>
                  <option value="late">Đi trễ</option>
                  <option value="leave">Nghỉ phép</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày:
                </label>
                <input type="date" className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
              </div>
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tìm kiếm:
                </label>
                <div className="relative">
                  <input type="text" placeholder="Tìm kiếm nhân viên, mã nhân viên..." className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
            <button className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-gray-200" onClick={() => {
            setFilterDepartment('all');
            setFilterStatus('all');
            setFilterDate(new Date().toISOString().split('T')[0]);
            setSearchQuery('');
          }}>
              <RefreshCwIcon className="h-4 w-4 mr-1" />
              Làm mới
            </button>
          </div>
        </div>
      </div>
      {/* Attendance Records Tab */}
      {activeTab === 'records' && <>
          {/* Attendance Summary */}
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="p-4 border-b">
              <h2 className="text-lg font-medium">Tổng quan điểm danh</h2>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Có mặt</p>
                      <p className="text-2xl font-semibold text-green-700">
                        {filteredRecords.filter(r => r.status === 'present').length}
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
                        {filteredRecords.filter(r => r.status === 'absent').length}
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
                        {filteredRecords.filter(r => r.status === 'late').length}
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-full">
                      <AlertCircleIcon className="h-6 w-6 text-yellow-600" />
                    </div>
                  </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Nghỉ phép</p>
                      <p className="text-2xl font-semibold text-blue-700">
                        {filteredRecords.filter(r => r.status === 'leave').length}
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
          {/* Attendance Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="text-lg font-medium">Danh sách chấm công</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mã NV
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nhân viên
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bộ phận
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tăng ca
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRecords.length > 0 ? filteredRecords.map(record => <tr key={record.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {record.employeeId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="bg-gray-100 p-1.5 rounded-full">
                              <UserIcon className="h-4 w-4 text-gray-500" />
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {record.employeeName}
                              </div>
                              <div className="text-xs text-gray-500">
                                {record.position}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.department}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(record.date).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.checkIn || '--:--'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.checkOut || '--:--'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(record.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.overtime > 0 ? <span>
                              {record.overtimeStart} - {record.overtimeEnd} (
                              {record.overtime}h)
                            </span> : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => handleViewEmployeeDetails(record.employeeId)} className="text-indigo-600 hover:text-indigo-900 mr-3">
                            Chi tiết NV
                          </button>
                          <button onClick={() => handleViewRecord(record)} className="text-indigo-600 hover:text-indigo-900 mr-3">
                            Chi tiết CC
                          </button>
                          {hasPermission('edit_attendance') && <button onClick={() => handleEditRecord(record)} className="text-blue-600 hover:text-blue-900 mr-3">
                              Sửa
                            </button>}
                          {hasPermission('delete_attendance') && <button onClick={() => handleDeleteRecord(record.id)} className="text-red-600 hover:text-red-900">
                              Xóa
                            </button>}
                        </td>
                      </tr>) : <tr>
                      <td colSpan={9} className="px-6 py-4 text-center text-gray-500">
                        Không tìm thấy bản ghi chấm công nào phù hợp với điều
                        kiện tìm kiếm.
                      </td>
                    </tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>}
      {/* Attendance Management Tab */}
      {activeTab === 'management' && <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-medium">Quản lý điểm danh hôm nay</h2>
            <div className="flex space-x-2">
              <button className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center text-sm" onClick={handleMassAttendanceUpdate}>
                <CheckIcon className="h-4 w-4 mr-2" />
                Cập nhật hàng loạt
              </button>
              <button className="bg-green-600 text-white px-4 py-2 rounded flex items-center text-sm">
                <DownloadIcon className="h-4 w-4 mr-2" />
                Xuất báo cáo
              </button>
            </div>
          </div>
          <div className="p-4">
            <div className="mb-4 bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CalendarIcon className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="font-medium text-blue-800">
                    Điểm danh ngày: {new Date().toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div className="text-sm text-blue-600">
                  Cập nhật lần cuối: {new Date().toLocaleTimeString('vi-VN')}
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500" />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mã NV
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nhân viên
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bộ phận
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
                  {employees.map(employee => <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500" />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {employee.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="bg-gray-100 p-1.5 rounded-full">
                            <UserIcon className="h-4 w-4 text-gray-500" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {employee.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {employee.position}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select className="border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={employee.status}>
                          <option value="present">Có mặt</option>
                          <option value="absent">Vắng mặt</option>
                          <option value="late">Đi trễ</option>
                          <option value="leave">Nghỉ phép</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input type="time" className="border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={employee.checkin !== '--:--' ? employee.checkin : ''} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input type="time" className="border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={employee.checkout !== '--:--' ? employee.checkout : ''} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500 mr-2" />
                        <input type="number" className="border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-16" placeholder="Giờ" min="0" step="0.5" />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button className="text-indigo-600 hover:text-indigo-900 mr-2">
                          Lưu
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          Chi tiết
                        </button>
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex justify-end">
              <button className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
                Lưu tất cả thay đổi
              </button>
            </div>
          </div>
        </div>}
      {/* Employees List Tab */}
      {activeTab === 'employees' && <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-medium">
              Danh sách nhân viên chi tiết
            </h2>
            <div className="flex space-x-2">
              <button className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center text-sm">
                <UserPlusIcon className="h-4 w-4 mr-2" />
                Thêm nhân viên
              </button>
              <button className="bg-green-600 text-white px-4 py-2 rounded flex items-center text-sm">
                <DownloadIcon className="h-4 w-4 mr-2" />
                Xuất danh sách
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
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
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Số điện thoại
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày vào làm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {employees.filter(emp => (filterDepartment === 'all' || emp.department === filterDepartment) && (searchQuery === '' || emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || emp.id.toLowerCase().includes(searchQuery.toLowerCase()))).map(employee => <tr key={employee.id} className="hover:bg-gray-50">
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
                        <div className="text-sm text-gray-900">
                          {employee.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {employee.phone}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {employee.joinDate}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(employee.status)}`}>
                          {getStatusText(employee.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-indigo-600 hover:text-indigo-900 mr-3" onClick={() => handleViewEmployeeDetails(employee.id)}>
                          Chi tiết
                        </button>
                        <button className="text-blue-600 hover:text-blue-900 mr-3">
                          Chấm công
                        </button>
                      </td>
                    </tr>)}
              </tbody>
            </table>
          </div>
        </div>}
      {/* View Attendance Modal */}
      {showAttendanceModal && selectedRecord && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-semibold">Chi tiết chấm công</h2>
              <button onClick={() => setShowAttendanceModal(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Mã nhân viên:</p>
                  <p className="font-medium">{selectedRecord.employeeId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Họ tên:</p>
                  <p className="font-medium">{selectedRecord.employeeName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Bộ phận:</p>
                  <p className="font-medium">{selectedRecord.department}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Chức vụ:</p>
                  <p className="font-medium">{selectedRecord.position}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Ngày:</p>
                  <p className="font-medium">
                    {new Date(selectedRecord.date).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Trạng thái:</p>
                  <div>{getStatusBadge(selectedRecord.status)}</div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Giờ vào:</p>
                  <p className="font-medium">
                    {selectedRecord.checkIn || '--:--'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Giờ ra:</p>
                  <p className="font-medium">
                    {selectedRecord.checkOut || '--:--'}
                  </p>
                </div>
              </div>
              {selectedRecord.overtime > 0 && <div className="mb-6 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <h4 className="font-medium text-yellow-800 mb-2">
                    Thông tin tăng ca
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-yellow-600 mb-1">Bắt đầu:</p>
                      <p className="font-medium">
                        {selectedRecord.overtimeStart}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-yellow-600 mb-1">Kết thúc:</p>
                      <p className="font-medium">
                        {selectedRecord.overtimeEnd}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-yellow-600 mb-1">Tổng giờ:</p>
                      <p className="font-medium">
                        {selectedRecord.overtime} giờ
                      </p>
                    </div>
                  </div>
                </div>}
              {selectedRecord.notes && <div className="mb-6">
                  <p className="text-sm text-gray-500 mb-1">Ghi chú:</p>
                  <p className="p-3 bg-gray-50 rounded-md">
                    {selectedRecord.notes}
                  </p>
                </div>}
              <div className="mt-6 flex justify-end space-x-3">
                <button onClick={() => setShowAttendanceModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                  Đóng
                </button>
                {hasPermission('edit_attendance') && <button onClick={() => {
              setShowAttendanceModal(false);
              handleEditRecord(selectedRecord);
            }} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    Chỉnh sửa
                  </button>}
              </div>
            </div>
          </div>
        </div>}
      {/* Employee Detail Modal */}
      {showEmployeeDetailModal && selectedEmployee && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
              <h2 className="text-lg font-semibold">Thông tin nhân viên</h2>
              <button onClick={() => setShowEmployeeDetailModal(false)} className="text-white hover:text-gray-200">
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
                        {attendanceHistory.map(day => {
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
      {/* New Attendance Modal */}
      {showNewAttendanceModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-semibold">
                Thêm bản ghi chấm công mới
              </h2>
              <button onClick={() => setShowNewAttendanceModal(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <form onSubmit={handleSaveNewAttendance}>
                <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h3 className="font-medium text-blue-800 mb-3 flex items-center">
                    <UserIcon className="h-4 w-4 mr-2" />
                    Thông tin nhân viên
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nhân viên:
                      </label>
                      <select name="employeeId" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required onChange={e => {
                    const selected = employeesList.find(emp => emp.id === e.target.value);
                    if (selected) {
                      const form = e.target.form;
                      if (form) {
                        ;
                        (form.elements.namedItem('employeeName') as HTMLInputElement).value = selected.name;
                        (form.elements.namedItem('department') as HTMLInputElement).value = selected.department;
                        (form.elements.namedItem('position') as HTMLInputElement).value = selected.position;
                      }
                    }
                  }}>
                        <option value="">-- Chọn nhân viên --</option>
                        {employeesList.map(emp => <option key={emp.id} value={emp.id}>
                            {emp.id} - {emp.name}
                          </option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Họ tên:
                      </label>
                      <input type="text" name="employeeName" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50" readOnly />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Bộ phận:
                      </label>
                      <input type="text" name="department" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50" readOnly />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Chức vụ:
                      </label>
                      <input type="text" name="position" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50" readOnly />
                    </div>
                  </div>
                </div>
                <div className="mb-6 bg-green-50 p-4 rounded-lg border border-green-200">
                  <h3 className="font-medium text-green-800 mb-3 flex items-center">
                    <ClipboardCheckIcon className="h-4 w-4 mr-2" />
                    Thông tin chấm công
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ngày:
                      </label>
                      <input type="date" name="date" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={new Date().toISOString().split('T')[0]} required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Trạng thái:
                      </label>
                      <select name="status" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required onChange={e => {
                    const form = e.target.form;
                    if (form) {
                      const status = e.target.value;
                      const checkInInput = form.elements.namedItem('checkIn') as HTMLInputElement;
                      const checkOutInput = form.elements.namedItem('checkOut') as HTMLInputElement;
                      if (status === 'absent' || status === 'leave') {
                        checkInInput.value = '';
                        checkOutInput.value = '';
                        checkInInput.disabled = true;
                        checkOutInput.disabled = true;
                      } else {
                        checkInInput.disabled = false;
                        checkOutInput.disabled = false;
                      }
                    }
                  }}>
                        <option value="">-- Chọn trạng thái --</option>
                        <option value="present">Có mặt</option>
                        <option value="late">Đi trễ</option>
                        <option value="absent">Vắng mặt</option>
                        <option value="leave">Nghỉ phép</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ vào:
                      </label>
                      <input type="time" name="checkIn" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ ra:
                      </label>
                      <input type="time" name="checkOut" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                </div>
                <div className="mb-6 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <h3 className="font-medium text-yellow-800 mb-3 flex items-center">
                    <ClockIcon className="h-4 w-4 mr-2" />
                    Thông tin tăng ca (nếu có)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ bắt đầu tăng ca:
                      </label>
                      <input type="time" name="overtimeStart" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ kết thúc tăng ca:
                      </label>
                      <input type="time" name="overtimeEnd" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ghi chú:
                  </label>
                  <textarea name="notes" rows={3} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập ghi chú nếu có..."></textarea>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button type="button" onClick={() => setShowNewAttendanceModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                    Hủy
                  </button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    Lưu bản ghi
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>}
      {/* Edit Attendance Modal */}
      {showEditModal && selectedRecord && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-semibold">
                Chỉnh sửa bản ghi chấm công
              </h2>
              <button onClick={() => setShowEditModal(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <form onSubmit={handleUpdateAttendance}>
                <div className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h3 className="font-medium text-blue-800 mb-3 flex items-center">
                    <UserIcon className="h-4 w-4 mr-2" />
                    Thông tin nhân viên
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mã nhân viên:
                      </label>
                      <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50" value={selectedRecord.employeeId} readOnly />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Họ tên:
                      </label>
                      <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50" value={selectedRecord.employeeName} readOnly />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Bộ phận:
                      </label>
                      <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50" value={selectedRecord.department} readOnly />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Chức vụ:
                      </label>
                      <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50" value={selectedRecord.position} readOnly />
                    </div>
                  </div>
                </div>
                <div className="mb-6 bg-green-50 p-4 rounded-lg border border-green-200">
                  <h3 className="font-medium text-green-800 mb-3 flex items-center">
                    <ClipboardCheckIcon className="h-4 w-4 mr-2" />
                    Thông tin chấm công
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ngày:
                      </label>
                      <input type="date" name="date" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={selectedRecord.date} required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Trạng thái:
                      </label>
                      <select name="status" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={selectedRecord.status} required onChange={e => {
                    const form = e.target.form;
                    if (form) {
                      const status = e.target.value;
                      const checkInInput = form.elements.namedItem('checkIn') as HTMLInputElement;
                      const checkOutInput = form.elements.namedItem('checkOut') as HTMLInputElement;
                      if (status === 'absent' || status === 'leave') {
                        checkInInput.value = '';
                        checkOutInput.value = '';
                        checkInInput.disabled = true;
                        checkOutInput.disabled = true;
                      } else {
                        checkInInput.disabled = false;
                        checkOutInput.disabled = false;
                      }
                    }
                  }}>
                        <option value="present">Có mặt</option>
                        <option value="late">Đi trễ</option>
                        <option value="absent">Vắng mặt</option>
                        <option value="leave">Nghỉ phép</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ vào:
                      </label>
                      <input type="time" name="checkIn" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={selectedRecord.checkIn} disabled={selectedRecord.status === 'absent' || selectedRecord.status === 'leave'} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ ra:
                      </label>
                      <input type="time" name="checkOut" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={selectedRecord.checkOut} disabled={selectedRecord.status === 'absent' || selectedRecord.status === 'leave'} />
                    </div>
                  </div>
                </div>
                <div className="mb-6 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <h3 className="font-medium text-yellow-800 mb-3 flex items-center">
                    <ClockIcon className="h-4 w-4 mr-2" />
                    Thông tin tăng ca (nếu có)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ bắt đầu tăng ca:
                      </label>
                      <input type="time" name="overtimeStart" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={selectedRecord.overtimeStart} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Giờ kết thúc tăng ca:
                      </label>
                      <input type="time" name="overtimeEnd" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={selectedRecord.overtimeEnd} />
                    </div>
                  </div>
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ghi chú:
                  </label>
                  <textarea name="notes" rows={3} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={selectedRecord.notes} placeholder="Nhập ghi chú nếu có..."></textarea>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                    Hủy
                  </button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    Lưu thay đổi
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>}
    </div>;
};
export default Attendance;