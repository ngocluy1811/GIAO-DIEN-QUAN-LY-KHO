import React, { useState, useEffect } from 'react';
import { 
  XMarkIcon, 
  CalendarIcon, 
  ClockIcon, 
  UserIcon, 
  ArrowPathIcon, 
  MagnifyingGlassIcon, 
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';
import { usePermission } from '../context/PermissionContext';
import { useUser } from '../context/UserContext';
import AttendanceModal from '../components/modals/AttendanceModal';
import LeaveRequestModal from '../components/modals/LeaveRequestModal';
import UserFormModal from '../components/permissions/UserFormModal';

const EmployeeManagement: React.FC = () => {
  const { roles } = usePermission();
  const { role } = useUser();
  
  // Check if user has permission to manage overtime
  const canManageOvertime = role === 'Admin' || role === 'TeamLeader' || 
                           roles.some((r: any) => r.name === 'Admin' || r.name === 'TeamLeader') || 
                           (roles as any).includes('Admin') || (roles as any).includes('TeamLeader') ||
                           // Fallback: if role is not properly detected, allow for testing
                           (role && role.toLowerCase().includes('admin'));
  
  // Role-based permission check
  
  // Filter states
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Data states
  const [employees, setEmployees] = useState<any[]>([]);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [overtimeEmployees, setOvertimeEmployees] = useState<Set<string>>(new Set());
  const [showEmployeeSelectionModal, setShowEmployeeSelectionModal] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<'checkin' | 'checkout' | null>(null);
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  // Modal states
  const [showEmployeeFormModal, setShowEmployeeFormModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showLeaveRequestModal, setShowLeaveRequestModal] = useState(false);
  const [showEmployeeDetailModal, setShowEmployeeDetailModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  // State for leave requests
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [selectedLeaveRequest, setSelectedLeaveRequest] = useState<any>(null);
  const [showLeaveRequestDetailModal, setShowLeaveRequestDetailModal] = useState(false);
  const [showCreateLeaveRequestModal, setShowCreateLeaveRequestModal] = useState(false);
  
  // State for departments
  const [departments, setDepartments] = useState<any[]>([]);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Filter employees based on department, status, and search query
  const filteredEmployees = employees.filter(employee => {
    // Fix department filtering - check both Name and name properties
    if (selectedDepartment !== 'all' && 
        employee.Department !== selectedDepartment && 
        employee.department !== selectedDepartment) {
      return false;
    }
    if (selectedStatus !== 'all' && employee.status !== selectedStatus) {
      return false;
    }
    // Fix search filtering - check both Name and name properties
    if (searchQuery && 
        !(employee.Name || employee.name || '').toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentEmployees = filteredEmployees.slice(startIndex, endIndex);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedDepartment, selectedStatus, searchQuery]);

  // Get employee attendance for today
  const getEmployeeAttendance = (employeeId: string) => {
    return attendanceData.find(attendance => attendance.userId?.toString() === employeeId);
  };

  // Handle employee click
  const handleEmployeeClick = (employee: any) => {
    setSelectedEmployee(employee);
    setShowEmployeeDetailModal(true);
  };

  // Handle add employee
  const handleAddEmployee = () => {
    setShowEmployeeFormModal(true);
  };

  // Handle attendance management
  const handleAttendanceManagement = () => {
    setShowAttendanceModal(true);
  };

  // Handle leave request management
  const handleLeaveRequestManagement = () => {
    setShowCreateLeaveRequestModal(true);
  };

  // Handle refresh attendance data
  const refreshAttendanceData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await apiService.get(`/attendance/records?date=${today}`) as any;
      if (response.success && response.data) {
        setAttendanceData(response.data);
      }
    } catch (error) {
      console.error('Failed to refresh attendance data:', error);
    }
  };

  // Handle overtime change
  const handleOvertimeChange = async (employeeId: string, checked: boolean) => {
    try {
      // Save to database
      const response = await apiService.post('/attendance/overtime-status', {
        userId: parseInt(employeeId),
        isOvertimeRequired: checked
      });

      if ((response as any).success) {
        // Update local state
        setOvertimeEmployees(prev => {
          const newSet = new Set(prev);
          if (checked) {
            newSet.add(employeeId);
          } else {
            newSet.delete(employeeId);
          }
          return newSet;
        });
        
        toast.success(checked ? 'Đã đánh dấu tăng ca' : 'Đã bỏ đánh dấu tăng ca');
      } else {
        toast.error('Lỗi khi cập nhật trạng thái tăng ca');
      }
    } catch (error) {
      console.error('Error updating overtime status:', error);
      toast.error('Lỗi khi cập nhật trạng thái tăng ca');
    }
  };

  // Handle approve leave request
  const handleApproveLeaveRequest = async (requestId: string) => {
    try {
      const response = await apiService.post(`/leave-requests/${requestId}/approve`, {
        comments: 'Đã duyệt từ trang quản lý nhân viên'
      });
      
      if ((response as any).success) {
        toast.success('Duyệt đơn xin phép thành công');
        // Refresh leave requests
        const fetchResponse = await apiService.get('/leave-requests') as any;
        if (fetchResponse.success && fetchResponse.data) {
          const mappedRequests = fetchResponse.data.map((request: any) => ({
            id: request.Id?.toString() || request.id,
            employeeId: request.EmployeeId || request.employeeId,
            employeeName: request.EmployeeName || request.employeeName,
            department: request.Department || request.department,
            type: request.Type || request.type,
            startDate: request.StartDate || request.startDate,
            endDate: request.EndDate || request.endDate,
            days: request.TotalDays || request.totalDays || request.days,
            reason: request.Reason || request.reason,
            status: request.Status || request.status,
            approvedBy: request.ApprovedBy || request.approvedBy,
            approvedOn: request.ApprovedDate || request.approvedDate
          }));
          setLeaveRequests(mappedRequests);
        }
      } else {
        toast.error('Lỗi khi duyệt đơn xin phép');
      }
    } catch (error) {
      console.error('Error approving leave request:', error);
      toast.error('Lỗi khi duyệt đơn xin phép');
    }
  };

  // Handle reject leave request
  const handleRejectLeaveRequest = async (requestId: string) => {
    try {
      const response = await apiService.post(`/leave-requests/${requestId}/reject`, {
        comments: 'Đã từ chối từ trang quản lý nhân viên'
      });
      
      if ((response as any).success) {
        toast.success('Từ chối đơn xin phép thành công');
        // Refresh leave requests
        const fetchResponse = await apiService.get('/leave-requests') as any;
        if (fetchResponse.success && fetchResponse.data) {
          const mappedRequests = fetchResponse.data.map((request: any) => ({
            id: request.Id?.toString() || request.id,
            employeeId: request.EmployeeId || request.employeeId,
            employeeName: request.EmployeeName || request.employeeName,
            department: request.Department || request.department,
            type: request.Type || request.type,
            startDate: request.StartDate || request.startDate,
            endDate: request.EndDate || request.endDate,
            days: request.TotalDays || request.totalDays || request.days,
            reason: request.Reason || request.reason,
            status: request.Status || request.status,
            approvedBy: request.ApprovedBy || request.approvedBy,
            approvedOn: request.ApprovedDate || request.approvedDate
          }));
          setLeaveRequests(mappedRequests);
        }
      } else {
        toast.error('Lỗi khi từ chối đơn xin phép');
      }
    } catch (error) {
      console.error('Error rejecting leave request:', error);
      toast.error('Lỗi khi từ chối đơn xin phép');
    }
  };

  // Handle employee selection
  const handleEmployeeSelection = (employeeId: string, checked: boolean) => {
    setSelectedEmployees(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(employeeId);
      } else {
        newSet.delete(employeeId);
      }
      return newSet;
    });
  };

  // Handle select all
  const handleSelectAll = () => {
    setSelectedEmployees(new Set(employees.map(emp => emp.id.toString())));
  };

  // Handle deselect all
  const handleDeselectAll = () => {
    setSelectedEmployees(new Set());
  };

  // Handle open employee selection modal
  const handleOpenEmployeeSelection = (actionType: 'checkin' | 'checkout') => {
    setBulkActionType(actionType);
    setShowEmployeeSelectionModal(true);
    setSelectedEmployees(new Set());
  };

  // Handle confirm bulk action
  const handleConfirmBulkAction = async () => {
    if (bulkActionType === 'checkin') {
      await handleBulkCheckIn();
    } else if (bulkActionType === 'checkout') {
      await handleBulkCheckOut();
    }
  };

  // Handle bulk check in
  const handleBulkCheckIn = async () => {
    if (selectedEmployees.size === 0) {
      toast.error('Vui lòng chọn ít nhất một nhân viên');
      return;
    }

    try {
      setLoading(true);
      const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' });
      let successCount = 0;
      let errorCount = 0;

      for (const employeeId of selectedEmployees) {
        try {
          // Check if employee already checked in today
          const existingRecord = attendanceData.find(record => 
            record.userId?.toString() === employeeId && 
            record.checkIn && 
            record.checkIn !== ''
          );
          
          if (existingRecord) {
            const employee = employees.find(emp => emp.id.toString() === employeeId);
            const employeeName = employee ? employee.name : `ID ${employeeId}`;
            toast.warning(`${employeeName}: Đã chấm công vào hôm nay`);
            errorCount++;
            continue;
          }

          const response = await apiService.post('/attendance/check-in', {
            userId: parseInt(employeeId),
            checkInTime: currentTime,
            date: new Date().toISOString().split('T')[0]
          }) as any;

          if ((response as any).success) {
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error: any) {
          console.error(`Error checking in employee ${employeeId}:`, error);
          
          // Extract error message from API response
          let errorMessage = 'Lỗi không xác định';
          if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
          } else if (error.message) {
            errorMessage = error.message;
          }
          
          // Show specific error message for this employee
          const employee = employees.find(emp => emp.id.toString() === employeeId);
          const employeeName = employee ? employee.name : `ID ${employeeId}`;
          
          // Only show warning toast, don't count as error for duplicate check-in
          if (errorMessage.includes('đã chấm công')) {
            toast.warning(`${employeeName}: ${errorMessage}`);
          } else {
            toast.error(`${employeeName}: ${errorMessage}`);
          }
          errorCount++;
        }
      }

      if (successCount > 0) {
        toast.success(`✅ Đã chấm công vào thành công cho ${successCount} nhân viên`);
        // Refresh attendance data
        await refreshAttendanceData();
      }
      if (errorCount > 0) {
        toast.info(`ℹ️ ${errorCount} nhân viên không thể chấm công vào`);
      }

      // Close modal
      setShowEmployeeSelectionModal(false);
      setBulkActionType(null);
      setSelectedEmployees(new Set());
    } catch (error) {
      console.error(`Error in bulk check in:`, error);
      toast.error(`Có lỗi xảy ra khi chấm công vào`);
    } finally {
      setLoading(false);
    }
  };

  // Handle bulk check out
  const handleBulkCheckOut = async () => {
    if (selectedEmployees.size === 0) {
      toast.error('Vui lòng chọn ít nhất một nhân viên');
      return;
    }

    try {
      setLoading(true);
      const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' });
      let successCount = 0;
      let errorCount = 0;

      for (const employeeId of selectedEmployees) {
        try {
          // Check if employee already checked out today
          const existingRecord = attendanceData.find(record => 
            record.userId?.toString() === employeeId && 
            record.checkOut && 
            record.checkOut !== ''
          );
          
          if (existingRecord) {
            const employee = employees.find(emp => emp.id.toString() === employeeId);
            const employeeName = employee ? employee.name : `ID ${employeeId}`;
            toast.warning(`${employeeName}: Đã chấm công ra hôm nay`);
            errorCount++;
            continue;
          }

          const response = await apiService.post('/attendance/check-out', {
            userId: parseInt(employeeId),
            checkOutTime: currentTime,
            date: new Date().toISOString().split('T')[0]
          }) as any;

          if ((response as any).success) {
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error: any) {
          console.error(`Error checking out employee ${employeeId}:`, error);
          
          // Extract error message from API response
          let errorMessage = 'Lỗi không xác định';
          if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
          } else if (error.message) {
            errorMessage = error.message;
          }
          
          // Show specific error message for this employee
          const employee = employees.find(emp => emp.id.toString() === employeeId);
          const employeeName = employee ? employee.name : `ID ${employeeId}`;
          
          // Only show warning toast, don't count as error for duplicate check-out
          if (errorMessage.includes('đã chấm công')) {
            toast.warning(`${employeeName}: ${errorMessage}`);
          } else {
            toast.error(`${employeeName}: ${errorMessage}`);
          }
          errorCount++;
        }
      }

      if (successCount > 0) {
        toast.success(`✅ Đã chấm công ra thành công cho ${successCount} nhân viên`);
        // Refresh attendance data
        await refreshAttendanceData();
      }
      if (errorCount > 0) {
        toast.info(`ℹ️ ${errorCount} nhân viên không thể chấm công ra`);
      }

      // Close modal
      setShowEmployeeSelectionModal(false);
      setBulkActionType(null);
      setSelectedEmployees(new Set());
    } catch (error) {
      console.error(`Error in bulk check out:`, error);
      toast.error(`Có lỗi xảy ra khi chấm công ra`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch employees from API
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        const response = await apiService.get('/employee') as any;
        if (response.success && response.data) {
          setEmployees(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch employees:', error);
        toast.error('Lỗi khi tải danh sách nhân viên');
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  // Fetch attendance data for today
  useEffect(() => {
    const fetchTodayAttendance = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const response = await apiService.get(`/attendance/records?date=${today}`) as any;
        if (response.success && response.data) {
          setAttendanceData(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch today attendance:', error);
        // Don't show error toast for attendance as it's optional
      }
    };

    fetchTodayAttendance();
  }, []);

  // Fetch overtime status for today
  useEffect(() => {
    const fetchOvertimeStatus = async () => {
      try {
        const response = await apiService.get('/attendance/overtime-status') as any;
        if (response.success && response.data) {
          const overtimeSet = new Set<string>(response.data.map((item: any) => item.userId.toString()));
          setOvertimeEmployees(overtimeSet);
        }
      } catch (error) {
        console.error('Failed to fetch overtime status:', error);
        // Don't show error toast for overtime as it's optional
      }
    };

    fetchOvertimeStatus();
  }, []);

  // Fetch leave requests from API
  useEffect(() => {
    const fetchLeaveRequests = async () => {
      try {
        const response = await apiService.get('/leave-requests') as any;
        if (response.success && response.data) {
          // Map API data to frontend format
          const mappedRequests = response.data.map((request: any) => ({
            id: request.Id?.toString() || request.id,
            employeeId: request.EmployeeId || request.employeeId,
            employeeName: request.EmployeeName || request.employeeName,
            department: request.Department || request.department,
            type: request.Type || request.type,
            startDate: request.StartDate || request.startDate,
            endDate: request.EndDate || request.endDate,
            days: request.TotalDays || request.totalDays || request.days,
            reason: request.Reason || request.reason,
            status: request.Status || request.status,
            approvedBy: request.ApprovedBy || request.approvedBy,
            approvedOn: request.ApprovedDate || request.approvedDate
          }));
          setLeaveRequests(mappedRequests);
        }
      } catch (error) {
        console.error('Failed to fetch leave requests:', error);
        // Use mock data as fallback
        setLeaveRequests([
          {
            id: '1',
            employeeId: 'admin',
            employeeName: 'Thanh An',
            department: 'Administration',
            type: 'Nghỉ phép',
            startDate: '2025-10-07',
            endDate: '2025-10-09',
    days: 3,
    reason: 'Nghỉ phép cá nhân',
    status: 'pending',
            approvedBy: null,
            approvedOn: null
          }
        ]);
      }
    };

    fetchLeaveRequests();
  }, []);

  // Fetch departments from API
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await apiService.get('/employee/departments') as any;
        if (response.success && response.data) {
          setDepartments(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch departments:', error);
        // Set default departments if API fails
        setDepartments([
          { id: 1, name: 'Administration', description: 'Administration Department' },
          { id: 2, name: 'TỔNG GIÁM ĐỐC', description: 'Tổng giám đốc' },
          { id: 3, name: 'PHÒNG KHO', description: 'Phòng kho' }
        ]);
      }
    };

    fetchDepartments();
  }, []);

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'present':
        return 'bg-green-100 text-green-800';
      case 'inactive':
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
      case 'active':
        return 'Hoạt động';
      case 'inactive':
        return 'Không hoạt động';
      case 'present':
        return 'Có mặt';
      case 'absent':
        return 'Vắng mặt';
      case 'late':
        return 'Trễ';
      case 'leave':
        return 'Nghỉ phép';
      default:
        return status;
    }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'Quản trị viên';
      case 'TeamLeader':
        return 'Tổ trưởng';
      case 'Warehouse':
        return 'Nhân viên kho';
      case 'Sales':
        return 'Nhân viên kinh doanh';
      default:
        return role;
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Quản lý nhân viên</h1>
              <p className="text-blue-100">Quản lý thông tin nhân viên và chấm công</p>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-blue-100">Tổng nhân viên</div>
                <div className="text-2xl font-bold">{employees.length}</div>
              </div>
              <div className="h-16 w-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <UserIcon className="h-8 w-8" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Thao tác nhanh</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <button
              onClick={handleAddEmployee}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-3 rounded-xl flex flex-col items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <UserIcon className="h-6 w-6" />
              <span className="text-sm font-medium">Thêm nhân viên</span>
          </button>
            
            <button
              onClick={() => handleOpenEmployeeSelection('checkin')}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-3 rounded-xl flex flex-col items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <ClockIcon className="h-6 w-6" />
              <span className="text-sm font-medium">Chấm công vào</span>
          </button>
            
            <button
              onClick={() => handleOpenEmployeeSelection('checkout')}
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-3 rounded-xl flex flex-col items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <ClockIcon className="h-6 w-6" />
              <span className="text-sm font-medium">Chấm công ra</span>
            </button>
            
            <button
              onClick={handleAttendanceManagement}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-4 py-3 rounded-xl flex flex-col items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <CalendarIcon className="h-6 w-6" />
              <span className="text-sm font-medium">Điểm danh</span>
            </button>
            
            <button
              onClick={handleLeaveRequestManagement}
              className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white px-4 py-3 rounded-xl flex flex-col items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <DocumentTextIcon className="h-6 w-6" />
              <span className="text-sm font-medium">Đơn xin nghỉ</span>
            </button>
            
            <button
              onClick={refreshAttendanceData}
              className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-4 py-3 rounded-xl flex flex-col items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <ArrowPathIcon className="h-6 w-6" />
              <span className="text-sm font-medium">Làm mới</span>
          </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Bộ lọc</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Phòng ban</label>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="all">Tất cả phòng ban</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
                </select>
              </div>
            
              <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Trạng thái</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Hoạt động</option>
                <option value="inactive">Không hoạt động</option>
                </select>
              </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Tìm kiếm</label>
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm theo tên nhân viên..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Today's Attendance Overview */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl shadow-lg border border-blue-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <CalendarIcon className="h-6 w-6 text-blue-600" />
              Tổng quan điểm danh hôm nay
            </h3>
            <div className="text-sm text-gray-500 bg-white px-3 py-1 rounded-full">
              {new Date().toLocaleDateString('vi-VN')}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Tổng nhân viên */}
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tổng nhân viên</p>
                  <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <UserIcon className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            {/* Đã chấm công vào */}
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Đã chấm công vào</p>
                  <p className="text-2xl font-bold text-green-600">
                    {attendanceData.filter(att => att.checkIn || att.CheckIn).length}
                  </p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                  <ClockIcon className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            {/* Đã chấm công ra */}
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Đã chấm công ra</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {attendanceData.filter(att => att.checkOut || att.CheckOut).length}
                  </p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <ClockIcon className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            {/* Tăng ca */}
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tăng ca</p>
                  <p className="text-2xl font-bold text-orange-600">{overtimeEmployees.size}</p>
                </div>
                <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <ClockIcon className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Vắng mặt */}
          <div className="mt-4 bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Vắng mặt</p>
                <p className="text-2xl font-bold text-red-600">
                  {employees.length - attendanceData.filter(att => att.checkIn || att.CheckIn).length}
                </p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <XMarkIcon className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Leave Requests */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl shadow-lg border border-purple-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <DocumentTextIcon className="h-6 w-6 text-purple-600" />
                Đơn xin nghỉ phép gần đây
              </h3>
              <div className="flex items-center gap-3">
                <div className="text-sm text-gray-500 bg-white px-3 py-1 rounded-full">
                  {leaveRequests.length} đơn
                </div>
                <button
                  onClick={() => setShowCreateLeaveRequestModal(true)}
                  className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Tạo đơn
              </button>
              </div>
            </div>
          </div>
          
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {leaveRequests.slice(0, 5).map((request) => (
              <div key={request.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-sm font-semibold text-gray-900">{request.employeeName}</h4>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {request.department}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mb-1">
                      <span className="font-medium">{request.type}</span> - {request.days} ngày
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      {request.startDate} → {request.endDate}
                    </div>
                    <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                      {request.reason}
                    </div>
                  </div>
                  <div className="ml-4 flex-shrink-0 flex flex-col gap-2">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      request.status === 'approved' ? 'bg-green-100 text-green-800 border border-green-200' :
                      request.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                      request.status === 'rejected' ? 'bg-red-100 text-red-800 border border-red-200' :
                      'bg-gray-100 text-gray-800 border border-gray-200'
                    }`}>
                      {request.status === 'approved' ? '✅ Đã duyệt' :
                       request.status === 'pending' ? '⏳ Chờ duyệt' :
                       request.status === 'rejected' ? '❌ Từ chối' :
                       request.status}
                    </span>
                    
                    {/* Action buttons */}
                    <div className="flex gap-1">
                      {/* Xem chi tiết */}
                      <button
                        onClick={() => {
                          setSelectedLeaveRequest(request);
                          setShowLeaveRequestDetailModal(true);
                        }}
                        className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition-colors"
                        title="Xem chi tiết"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
              </button>
                      
                      {/* Duyệt - chỉ hiện với Admin và đơn pending */}
                      {canManageOvertime && request.status === 'pending' && (
                        <button
                          onClick={() => handleApproveLeaveRequest(request.id)}
                          className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-green-600 rounded hover:bg-green-700 transition-colors"
                          title="Duyệt đơn"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                      )}
                      
                      {/* Từ chối - chỉ hiện với Admin và đơn pending */}
                      {canManageOvertime && request.status === 'pending' && (
                        <button
                          onClick={() => handleRejectLeaveRequest(request.id)}
                          className="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
                          title="Từ chối đơn"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
            </div>
                  </div>
                </div>
              </div>
            ))}
            
            {leaveRequests.length === 0 && (
              <div className="text-center py-8">
                <DocumentTextIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">Không có đơn xin nghỉ gần đây</p>
                <p className="text-xs text-gray-400 mt-1">Tất cả đơn xin nghỉ sẽ hiển thị ở đây</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Nhân viên
                  </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Phòng ban
                  </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Chức vụ
                  </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Trạng thái
                  </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Giờ vào
                  </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Giờ ra
                  </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Tăng ca
                  </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
              {currentEmployees.map(employee => {
                const attendance = getEmployeeAttendance(employee.id.toString());
                const isOvertime = overtimeEmployees.has(employee.id.toString());
                
                // Employee overtime status check
                
                return (
                  <tr key={employee.id} className="hover:bg-blue-50 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <UserIcon className="h-6 w-6 text-gray-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {employee.name}
                            {isOvertime && (
                              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                Phải tăng ca hôm nay
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-500">{employee.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getRoleText(employee.position)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(employee.status)}`}>
                        {getStatusText(employee.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {attendance?.checkIn || attendance?.CheckIn || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {attendance?.checkOut || attendance?.CheckOut || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {canManageOvertime ? (
                        <div className="flex items-center">
                          <input 
                            type="checkbox" 
                            className="h-5 w-5 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 focus:ring-2" 
                            checked={isOvertime}
                            onChange={(e) => handleOvertimeChange(employee.id.toString(), e.target.checked)}
                            disabled={employee.status === 'absent' || employee.status === 'leave'} 
                          />
                          <span className="ml-2 text-xs text-gray-500">
                            {isOvertime ? 'Có' : 'Không'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">
                          {isOvertime ? 'Có' : 'Không'}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button 
                        className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg" 
                        onClick={() => handleEmployeeClick(employee)}
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                );
              })}
              </tbody>
            </table>
      </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-6 py-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
              <div className="flex items-center text-sm text-gray-700">
                <span>
                  Hiển thị {startIndex + 1} đến {Math.min(endIndex, filteredEmployees.length)} trong tổng số {filteredEmployees.length} nhân viên
                </span>
                  </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Trước
                </button>
                
                {/* Page numbers */}
                <div className="flex space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    // Show first 3 pages, last 3 pages, and current page with context
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-3 py-2 text-sm font-medium rounded-lg ${
                            currentPage === page
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {page}
            </button>
                      );
                    } else if (
                      page === currentPage - 2 ||
                      page === currentPage + 2
                    ) {
                      return (
                        <span key={page} className="px-3 py-2 text-sm text-gray-500">
                          ...
                    </span>
                      );
                    }
                    return null;
                  })}
                  </div>
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sau
                      </button>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Employee Selection Modal */}
      {showEmployeeSelectionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Chọn nhân viên để {bulkActionType === 'checkin' ? 'chấm công vào' : 'chấm công ra'}
            </h3>
            
            <div className="mb-4">
              <div className="flex gap-2 mb-3">
                <button
                  onClick={handleSelectAll}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded text-sm"
                >
                  Chọn tất cả
              </button>
                <button
                  onClick={handleDeselectAll}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
                >
                  Bỏ chọn tất cả
              </button>
            </div>
              <p className="text-sm text-gray-600">
                Đã chọn: {selectedEmployees.size}/{employees.length} nhân viên
              </p>
                      </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {employees.map((employee) => (
                <label key={employee.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                  <input
                    type="checkbox"
                    checked={selectedEmployees.has(employee.id.toString())}
                    onChange={(e) => handleEmployeeSelection(employee.id.toString(), e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {employee.name}
                    </div>
                            <div className="text-sm text-gray-500">
                      {employee.department} - {employee.position}
                            </div>
                          </div>
                </label>
              ))}
                        </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowEmployeeSelectionModal(false);
                  setBulkActionType(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmBulkAction}
                disabled={loading || selectedEmployees.size === 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Đang xử lý...' : `Xác nhận ${bulkActionType === 'checkin' ? 'chấm công vào' : 'chấm công ra'}`}
              </button>
                            </div>
                            </div>
                          </div>
      )}

      {/* Employee Detail Modal */}
      {showEmployeeDetailModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-y-auto">
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-t-2xl p-6 text-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <UserIcon className="h-8 w-8" />
                        </div>
                          <div>
                    <h2 className="text-2xl font-bold">{selectedEmployee.Name || selectedEmployee.name}</h2>
                    <p className="text-blue-100">{selectedEmployee.Department || selectedEmployee.department}</p>
                            </div>
                          </div>
                <button
                  onClick={() => setShowEmployeeDetailModal(false)}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <XMarkIcon className="h-8 w-8" />
                </button>
                        </div>
                            </div>

            {/* Content */}
            <div className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Personal Information */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <UserIcon className="h-6 w-6 text-blue-600" />
                    Thông tin cá nhân
                  </h3>
                  <div className="space-y-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Họ tên</label>
                      <p className="text-lg text-gray-900 font-medium">{selectedEmployee.Name || selectedEmployee.name}</p>
                            </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                      <p className="text-lg text-gray-900">{selectedEmployee.Email || selectedEmployee.email}</p>
                          </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Số điện thoại</label>
                      <p className="text-lg text-gray-900">{selectedEmployee.Phone || selectedEmployee.phone}</p>
                        </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Địa chỉ</label>
                      <p className="text-lg text-gray-900">{selectedEmployee.Address || selectedEmployee.address || 'Chưa cập nhật'}</p>
                      </div>
                    </div>
                </div>

                {/* Work Information */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl p-6 border border-purple-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <CalendarIcon className="h-6 w-6 text-purple-600" />
                        Thông tin công việc
                  </h3>
                  <div className="space-y-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phòng ban</label>
                      <p className="text-lg text-gray-900 font-medium">{selectedEmployee.Department || selectedEmployee.department}</p>
                        </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Chức vụ</label>
                      <p className="text-lg text-gray-900">{getRoleText(selectedEmployee.Position || selectedEmployee.position)}</p>
                        </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Trạng thái</label>
                      <span className={`px-3 py-2 inline-flex text-sm font-semibold rounded-full ${getStatusColor(selectedEmployee.Status || selectedEmployee.status)}`}>
                        {getStatusText(selectedEmployee.Status || selectedEmployee.status)}
                          </span>
                        </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Ngày vào làm</label>
                      <p className="text-lg text-gray-900">{selectedEmployee.JoinDate || selectedEmployee.joinDate}</p>
                        </div>
                        </div>
                      </div>
                    </div>

              {/* Attendance History */}
              <div className="mt-8">
                <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl p-6 border border-green-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <ClockIcon className="h-6 w-6 text-green-600" />
                    Lịch sử chấm công
                  </h3>
                  <div className="bg-white rounded-lg overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            Ngày
                          </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            Giờ vào
                          </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            Giờ ra
                          </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                            Trạng thái
                          </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                              Tăng ca
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                          {/* Mock data removed - using real API data */}
                          {[].map((day: any) => {
                            const record = day.records.find((r: any) => r.employeeId === selectedEmployee.id);
                    if (!record) return null;
                            return <tr key={day.date} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {day.date}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {record.checkin}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {record.checkout}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${getStatusColor(record.status)}`}>
                                  {getStatusText(record.status)}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {record.overtime > 0 ? record.overtime : '-'}
                              </td>
                            </tr>;
                  })}
                          {[].length === 0 && (
                            <tr>
                              <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                <ClockIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-sm">Chưa có dữ liệu chấm công</p>
                              </td>
                            </tr>
                          )}
                      </tbody>
                    </table>
                  </div>
                        </div>
                      </div>
                      </div>

              {/* Action Buttons */}
              <div className="mt-8 flex justify-end space-x-4">
                <button
                  onClick={() => setShowEmployeeDetailModal(false)}
                  className="px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Đóng
                    </button>
                      </div>
                      </div>
                    </div>
                  </div>
      )}

      {/* Leave Request Detail Modal */}
      {showLeaveRequestDetailModal && selectedLeaveRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Chi tiết đơn xin phép</h2>
              <button
                onClick={() => {
                  setShowLeaveRequestDetailModal(false);
                  setSelectedLeaveRequest(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
                    </button>
                  </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Thông tin nhân viên */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Thông tin nhân viên
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Tên nhân viên</label>
                    <p className="text-gray-900 font-medium">{selectedLeaveRequest.employeeName}</p>
                  </div>
                      <div>
                    <label className="text-sm font-medium text-gray-500">Mã nhân viên</label>
                    <p className="text-gray-900">{selectedLeaveRequest.employeeId}</p>
                        </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phòng ban</label>
                    <p className="text-gray-900">{selectedLeaveRequest.department}</p>
                      </div>
                </div>
              </div>

              {/* Thông tin đơn xin phép */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Thông tin đơn xin phép
                </h3>
                <div className="space-y-3">
                      <div>
                    <label className="text-sm font-medium text-gray-500">Loại nghỉ</label>
                    <p className="text-gray-900 font-medium">{selectedLeaveRequest.type}</p>
                        </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Thời gian</label>
                    <p className="text-gray-900">{selectedLeaveRequest.startDate} - {selectedLeaveRequest.endDate}</p>
                    <p className="text-sm text-gray-600">{selectedLeaveRequest.days} ngày</p>
                      </div>
                      <div>
                    <label className="text-sm font-medium text-gray-500">Ngày tạo đơn</label>
                    <p className="text-gray-900">{selectedLeaveRequest.approvedOn || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

            {/* Lý do và trạng thái */}
            <div className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Lý do xin nghỉ</label>
                <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                  <p className="text-gray-900">{selectedLeaveRequest.reason}</p>
            </div>
          </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-500">Trạng thái</label>
                  <div className="mt-1">
                    <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                      selectedLeaveRequest.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      selectedLeaveRequest.status === 'approved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {selectedLeaveRequest.status === 'pending' ? 'Chờ duyệt' :
                       selectedLeaveRequest.status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Thông tin duyệt/từ chối */}
              {(selectedLeaveRequest.status === 'approved' || selectedLeaveRequest.status === 'rejected') && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">Thông tin xử lý</h4>
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs font-medium text-blue-700">Người xử lý</label>
                      <p className="text-blue-900">{selectedLeaveRequest.approvedBy || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-blue-700">Ngày xử lý</label>
                      <p className="text-blue-900">{selectedLeaveRequest.approvedOn || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center mt-6">
              <div className="flex space-x-3">
                {/* Nút Duyệt - chỉ hiện với Admin và đơn pending */}
                {canManageOvertime && selectedLeaveRequest.status === 'pending' && (
                  <button
                    onClick={() => {
                      handleApproveLeaveRequest(selectedLeaveRequest.id);
                      setShowLeaveRequestDetailModal(false);
                      setSelectedLeaveRequest(null);
                    }}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Duyệt đơn
                  </button>
                )}
                
                {/* Nút Từ chối - chỉ hiện với Admin và đơn pending */}
                {canManageOvertime && selectedLeaveRequest.status === 'pending' && (
                  <button
                    onClick={() => {
                      handleRejectLeaveRequest(selectedLeaveRequest.id);
                      setShowLeaveRequestDetailModal(false);
                      setSelectedLeaveRequest(null);
                    }}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Từ chối đơn
                  </button>
                )}
              </div>
              
              <button
                onClick={() => {
                  setShowLeaveRequestDetailModal(false);
                  setSelectedLeaveRequest(null);
                }}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Leave Request Modal */}
      {showCreateLeaveRequestModal && (
        <CreateLeaveRequestModal
          onClose={() => setShowCreateLeaveRequestModal(false)}
          onSuccess={() => {
            setShowCreateLeaveRequestModal(false);
            // Refresh leave requests
            const fetchLeaveRequests = async () => {
              try {
                const response = await apiService.get('/leave-requests') as any;
                if (response.success && response.data) {
                  const mappedRequests = response.data.map((request: any) => ({
                    id: request.Id?.toString() || request.id,
                    employeeId: request.EmployeeId || request.employeeId,
                    employeeName: request.EmployeeName || request.employeeName,
                    department: request.Department || request.department,
                    type: request.Type || request.type,
                    startDate: request.StartDate || request.startDate,
                    endDate: request.EndDate || request.endDate,
                    days: request.TotalDays || request.totalDays || request.days,
                    reason: request.Reason || request.reason,
                    status: request.Status || request.status,
                    approvedBy: request.ApprovedBy || request.approvedBy,
                    approvedOn: request.ApprovedDate || request.approvedDate
                  }));
                  setLeaveRequests(mappedRequests);
                }
              } catch (error) {
                console.error('Failed to refresh leave requests:', error);
              }
            };
            fetchLeaveRequests();
          }}
        />
      )}

      {/* Modals */}
      {showAttendanceModal && <AttendanceModal onClose={() => setShowAttendanceModal(false)} attendanceRecords={[]} employees={employees} />}

      {/* Leave Request Modal */}
      {showLeaveRequestModal && <LeaveRequestModal onClose={() => setShowLeaveRequestModal(false)} leaveRequests={leaveRequests} employees={employees} />}

      {/* Employee Form Modal - Using UserFormModal */}
      {showEmployeeFormModal && (
        <UserFormModal
          onClose={() => setShowEmployeeFormModal(false)}
          userId={null}
          onSubmit={() => {
      setShowEmployeeFormModal(false);
            // Refresh employee list
            window.location.reload();
          }}
        />
      )}
    </div>
  );
};

// Create Leave Request Modal Component
const CreateLeaveRequestModal: React.FC<{
  onClose: () => void;
  onSuccess: () => void;
}> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    type: '',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.type || !formData.startDate || !formData.endDate || !formData.reason) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    if (totalDays <= 0) {
      toast.error('Ngày kết thúc phải sau ngày bắt đầu');
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.post('/leave-requests', {
        type: formData.type,
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalDays: totalDays,
        reason: formData.reason
      });

      if ((response as any).success) {
        toast.success('Tạo đơn xin phép thành công');
        onSuccess();
      } else {
        toast.error('Lỗi khi tạo đơn xin phép');
      }
    } catch (error) {
      console.error('Error creating leave request:', error);
      toast.error('Lỗi khi tạo đơn xin phép');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Tạo đơn xin phép</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loại nghỉ
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Chọn loại nghỉ</option>
              <option value="Nghỉ phép">Nghỉ phép</option>
              <option value="Nghỉ ốm">Nghỉ ốm</option>
              <option value="Nghỉ việc riêng">Nghỉ việc riêng</option>
              <option value="Nghỉ không lương">Nghỉ không lương</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngày bắt đầu
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngày kết thúc
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lý do
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              required
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Đang tạo...' : 'Tạo đơn'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeManagement;