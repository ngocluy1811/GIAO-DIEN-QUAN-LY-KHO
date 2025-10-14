import React, { useEffect, useState } from 'react';
import { ClockIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';

type AttendanceRecord = {
  id: number;
  userId: number;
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
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showCheckOutModal, setShowCheckOutModal] = useState(false);
  const [showEmployeeSelectionModal, setShowEmployeeSelectionModal] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [bulkActionType, setBulkActionType] = useState<'checkin' | 'checkout' | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]); // Default to today
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Load employees from API
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await apiService.get('/employee') as any;
        if (response.success && response.data) {
          setEmployees(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch employees:', error);
      }
    };

    fetchEmployees();
  }, []);

  // Load data from API
  useEffect(() => {
    const fetchAttendanceData = async () => {
      try {
        setLoading(true);
        // Send today's date as default filter
        const today = new Date().toISOString().split('T')[0];
        const response = await apiService.get(`/attendance/records?date=${today}`) as any;
        if (response.success && response.data) {
          // Map API data to frontend format
          const mappedRecords = response.data.map((record: any) => {
            // Find employee info from employees array
            const employee = employees.find(emp => 
              (emp.Id || emp.id) === record.UserId || 
              (emp.Id || emp.id) === record.EmployeeId ||
              (emp.Id || emp.id) === record.employeeId
            );
            
            return {
              id: record.Id,
              userId: record.UserId,
              employeeId: record.EmployeeId || record.employeeId || record.UserId || '',
              employeeName: employee ? (employee.Name || employee.name || employee.FullName || employee.fullName) : (record.EmployeeName || record.employeeName || 'Nhân viên'),
              department: employee ? (employee.Department || employee.department || employee.DepartmentName || employee.departmentName) : (record.Department || record.department || 'Chưa phân công'),
              position: employee ? (employee.Position || employee.position || employee.JobTitle || employee.jobTitle) : (record.Position || record.position || 'Employee'),
              date: record.Date || record.date || '',
              checkIn: record.CheckIn || record.checkIn || '',
              checkOut: record.CheckOut || record.checkOut || '',
              status: record.Status || record.status || 'present',
              overtime: record.Overtime || record.overtime || 0,
              overtimeStart: record.OvertimeStartTime || record.overtimeStart || '',
              overtimeEnd: record.OvertimeEndTime || record.overtimeEnd || '',
              notes: record.Notes || record.notes || ''
            };
          });
          setRecords(mappedRecords);
        } else {
          toast.error('Không thể tải dữ liệu chấm công');
          setRecords([]);
        }
      } catch (error) {
        console.error('Failed to fetch attendance data:', error);
        toast.error('Lỗi khi tải dữ liệu chấm công');
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendanceData();
  }, []);

  // Reload data when date filter changes
  useEffect(() => {
    const fetchAttendanceData = async () => {
      try {
        setLoading(true);
        const response = await apiService.get(`/attendance/records?date=${dateFilter}`) as any;
        if (response.success && response.data) {
          // Map API data to frontend format
          const mappedRecords = response.data.map((record: any) => {
            // Find employee info from employees array
            const employee = employees.find(emp => 
              (emp.Id || emp.id) === record.UserId || 
              (emp.Id || emp.id) === record.EmployeeId ||
              (emp.Id || emp.id) === record.employeeId
            );
            
            return {
              id: record.Id,
              userId: record.UserId,
              employeeId: record.EmployeeId || record.employeeId || record.UserId || '',
              employeeName: employee ? (employee.Name || employee.name || employee.FullName || employee.fullName) : (record.EmployeeName || record.employeeName || 'Nhân viên'),
              department: employee ? (employee.Department || employee.department || employee.DepartmentName || employee.departmentName) : (record.Department || record.department || 'Chưa phân công'),
              position: employee ? (employee.Position || employee.position || employee.JobTitle || employee.jobTitle) : (record.Position || record.position || 'Employee'),
              date: record.Date || record.date || '',
              checkIn: record.CheckIn || record.checkIn || '',
              checkOut: record.CheckOut || record.checkOut || '',
              status: record.Status || record.status || 'present',
              overtime: record.Overtime || record.overtime || 0,
              overtimeStart: record.OvertimeStartTime || record.overtimeStart || '',
              overtimeEnd: record.OvertimeEndTime || record.overtimeEnd || '',
              notes: record.Notes || record.notes || ''
            };
          });
          setRecords(mappedRecords);
        } else {
          toast.error('Không thể tải dữ liệu chấm công');
          setRecords([]);
        }
      } catch (error) {
        console.error('Failed to fetch attendance data:', error);
        toast.error('Lỗi khi tải dữ liệu chấm công');
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    if (dateFilter) {
      fetchAttendanceData();
    }
  }, [dateFilter, employees]);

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

  const handleSelectAll = () => {
    const allEmployeeIds = employees.map(emp => (emp.Id || emp.id).toString());
    setSelectedEmployees(new Set(allEmployeeIds));
  };

  const handleDeselectAll = () => {
    setSelectedEmployees(new Set());
  };

  // Handle opening employee selection modal
  const handleOpenEmployeeSelection = (actionType: 'checkin' | 'checkout') => {
    setBulkActionType(actionType);
    setShowEmployeeSelectionModal(true);
  };

  // Handle confirming bulk action after employee selection
  const handleConfirmBulkAction = async () => {
    if (bulkActionType === 'checkin') {
      await handleBulkCheckIn();
    } else if (bulkActionType === 'checkout') {
      await handleBulkCheckOut();
    }
    setShowEmployeeSelectionModal(false);
    setBulkActionType(null);
  };

  // Filter records based on filters
  const filteredRecords = records.filter(record => {
    const matchesDate = !dateFilter || record.date === dateFilter;
    const matchesDepartment = !departmentFilter || record.department.toLowerCase().includes(departmentFilter.toLowerCase());
    const matchesStatus = !statusFilter || record.status === statusFilter;
    return matchesDate && matchesDepartment && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRecords = filteredRecords.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [dateFilter, departmentFilter, statusFilter]);

  // Bulk check in/out functions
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
          // Check if employee already checked in on selected date
          const selectedDate = dateFilter || new Date().toISOString().split('T')[0];
          const existingRecord = records.find(record => 
            record.userId?.toString() === employeeId && 
            record.date === selectedDate &&
            record.checkIn && 
            record.checkIn !== ''
          );
          
          if (existingRecord) {
            const employee = employees.find(emp => (emp.Id || emp.id).toString() === employeeId);
            const employeeName = employee ? (employee.Name || employee.name || 'N/A') : `ID ${employeeId}`;
            toast.warning(`${employeeName}: Đã chấm công vào ngày ${selectedDate}`);
            errorCount++;
            continue;
          }

          const response = await apiService.post('/attendance/check-in', {
            userId: parseInt(employeeId),
            checkInTime: currentTime,
            date: dateFilter || new Date().toISOString().split('T')[0]
          });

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
          const employee = employees.find(emp => (emp.Id || emp.id).toString() === employeeId);
          const employeeName = employee ? (employee.Name || employee.name || 'N/A') : `ID ${employeeId}`;
          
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
        // Reload data
        const response = await apiService.get('/attendance/records') as any;
        if (response.success && response.data) {
          const mappedRecords = response.data.map((record: any) => ({
            id: record.Id,
            userId: record.UserId,
            employeeId: record.EmployeeId || record.employeeId || '',
            employeeName: record.EmployeeName || record.employeeName || 'N/A',
            department: record.Department || record.department || 'N/A',
            position: record.Position || record.position || 'N/A',
            date: record.Date || record.date || '',
            checkIn: record.CheckIn || record.checkIn || '',
            checkOut: record.CheckOut || record.checkOut || '',
            status: record.Status || record.status || 'present',
            overtime: record.Overtime || record.overtime || 0,
            overtimeStart: record.OvertimeStartTime || record.overtimeStart || '',
            overtimeEnd: record.OvertimeEndTime || record.overtimeEnd || '',
            notes: record.Notes || record.notes || ''
          }));
          setRecords(mappedRecords);
        }
      }
      if (errorCount > 0) {
        toast.info(`ℹ️ ${errorCount} nhân viên không thể chấm công vào (đã chấm công hoặc có lỗi)`);
      }
    } catch (error) {
      console.error('Error in bulk check in:', error);
      toast.error('Có lỗi xảy ra khi chấm công vào');
    } finally {
      setLoading(false);
    }
  };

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
          // Check if employee already checked out on selected date
          const selectedDate = dateFilter || new Date().toISOString().split('T')[0];
          const existingRecord = records.find(record => 
            record.userId?.toString() === employeeId && 
            record.date === selectedDate &&
            record.checkOut && 
            record.checkOut !== ''
          );
          
          if (existingRecord) {
            const employee = employees.find(emp => (emp.Id || emp.id).toString() === employeeId);
            const employeeName = employee ? (employee.Name || employee.name || 'N/A') : `ID ${employeeId}`;
            toast.warning(`${employeeName}: Đã chấm công ra ngày ${selectedDate}`);
            errorCount++;
            continue;
          }

          // Check if employee has checked in on selected date
          const checkInRecord = records.find(record => 
            record.userId?.toString() === employeeId && 
            record.date === selectedDate &&
            record.checkIn && 
            record.checkIn !== ''
          );
          
          if (!checkInRecord) {
            const employee = employees.find(emp => (emp.Id || emp.id).toString() === employeeId);
            const employeeName = employee ? (employee.Name || employee.name || 'N/A') : `ID ${employeeId}`;
            toast.warning(`${employeeName}: Chưa chấm công vào ngày ${selectedDate}`);
            errorCount++;
            continue;
          }

          const response = await apiService.post('/attendance/check-out', {
            userId: parseInt(employeeId),
            checkOutTime: currentTime,
            date: dateFilter || new Date().toISOString().split('T')[0]
          });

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
          const employee = employees.find(emp => (emp.Id || emp.id).toString() === employeeId);
          const employeeName = employee ? (employee.Name || employee.name || 'N/A') : `ID ${employeeId}`;
          
          // Only show warning toast, don't count as error for duplicate check-out
          if (errorMessage.includes('đã chấm công') || errorMessage.includes('chưa chấm công')) {
            toast.warning(`${employeeName}: ${errorMessage}`);
          } else {
            toast.error(`${employeeName}: ${errorMessage}`);
          }
          errorCount++;
        }
      }

      if (successCount > 0) {
        toast.success(`✅ Đã chấm công ra thành công cho ${successCount} nhân viên`);
        // Reload data
        const response = await apiService.get('/attendance/records') as any;
        if (response.success && response.data) {
          const mappedRecords = response.data.map((record: any) => {
            // Find employee info from employees array
            const employee = employees.find(emp => 
              (emp.Id || emp.id) === record.UserId || 
              (emp.Id || emp.id) === record.EmployeeId ||
              (emp.Id || emp.id) === record.employeeId
            );
            
            return {
              id: record.Id,
              userId: record.UserId,
              employeeId: record.EmployeeId || record.employeeId || record.UserId || '',
              employeeName: employee ? (employee.Name || employee.name || employee.FullName || employee.fullName) : (record.EmployeeName || record.employeeName || 'Nhân viên'),
              department: employee ? (employee.Department || employee.department || employee.DepartmentName || employee.departmentName) : (record.Department || record.department || 'Chưa phân công'),
              position: employee ? (employee.Position || employee.position || employee.JobTitle || employee.jobTitle) : (record.Position || record.position || 'Employee'),
              date: record.Date || record.date || '',
              checkIn: record.CheckIn || record.checkIn || '',
              checkOut: record.CheckOut || record.checkOut || '',
              status: record.Status || record.status || 'present',
              overtime: record.Overtime || record.overtime || 0,
              overtimeStart: record.OvertimeStartTime || record.overtimeStart || '',
              overtimeEnd: record.OvertimeEndTime || record.overtimeEnd || '',
              notes: record.Notes || record.notes || ''
            };
          });
          setRecords(mappedRecords);
        }
      }
      if (errorCount > 0) {
        toast.info(`ℹ️ ${errorCount} nhân viên không thể chấm công ra (chưa chấm công vào hoặc có lỗi)`);
      }
    } catch (error) {
      console.error('Error in bulk check out:', error);
      toast.error('Có lỗi xảy ra khi chấm công ra');
    } finally {
      setLoading(false);
    }
  };


  // Handle check in
  const handleCheckIn = async () => {
    if (!currentUser) {
      toast.error('Không tìm thấy thông tin người dùng');
      return;
    }
    
    setLoading(true);
    try {
      const now = new Date();
      const timeString = now.toTimeString().split(' ')[0].substring(0, 5);
      
      // Call API to check in
      const response = await apiService.post('/attendance/check-in', {
        userId: parseInt(currentUser.id.toString()),
        checkInTime: timeString,
        date: dateFilter || now.toISOString().split('T')[0]
      }) as any;

      if (response.success) {
        toast.success(`Chấm công vào lúc ${timeString} thành công!`);
        setShowCheckInModal(false);
        // Reload data
        const fetchResponse = await apiService.get('/attendance/records') as any;
        if (fetchResponse.success && fetchResponse.data) {
          setRecords(fetchResponse.data);
        }
      } else {
        toast.error('Lỗi khi chấm công vào');
      }
    } catch (error) {
      console.error('Check in error:', error);
      toast.error('Lỗi khi chấm công vào');
    } finally {
      setLoading(false);
    }
  };

  // Handle check out
  const handleCheckOut = async () => {
    if (!currentUser) {
      toast.error('Không tìm thấy thông tin người dùng');
      return;
    }
    
    setLoading(true);
    try {
      const now = new Date();
      const timeString = now.toTimeString().split(' ')[0].substring(0, 5);
      
      // Call API to check out
      const requestData = {
        userId: parseInt(currentUser.id.toString()),
        checkOutTime: timeString,
        date: dateFilter || now.toISOString().split('T')[0]
      };
      
      console.log('Check-out request data:', requestData);
      console.log('Current user:', currentUser);
      console.log('Date filter:', dateFilter);
      
      const response = await apiService.post('/attendance/check-out', requestData) as any;

      if (response.success) {
        toast.success(`Chấm công ra lúc ${timeString} thành công!`);
        setShowCheckOutModal(false);
        // Reload data
        const fetchResponse = await apiService.get('/attendance/records') as any;
        if (fetchResponse.success && fetchResponse.data) {
          const mappedRecords = fetchResponse.data.map((record: any) => {
            // Find employee info from employees array
            const employee = employees.find(emp => 
              (emp.Id || emp.id) === record.UserId || 
              (emp.Id || emp.id) === record.EmployeeId ||
              (emp.Id || emp.id) === record.employeeId
            );
            
            return {
              id: record.Id,
              userId: record.UserId,
              employeeId: record.EmployeeId || record.employeeId || record.UserId || '',
              employeeName: employee ? (employee.Name || employee.name || employee.FullName || employee.fullName) : (record.EmployeeName || record.employeeName || 'Nhân viên'),
              department: employee ? (employee.Department || employee.department || employee.DepartmentName || employee.departmentName) : (record.Department || record.department || 'Chưa phân công'),
              position: employee ? (employee.Position || employee.position || employee.JobTitle || employee.jobTitle) : (record.Position || record.position || 'Employee'),
              date: record.Date || record.date || '',
              checkIn: record.CheckIn || record.checkIn || '',
              checkOut: record.CheckOut || record.checkOut || '',
              status: record.Status || record.status || 'present',
              overtime: record.Overtime || record.overtime || 0,
              overtimeStart: record.OvertimeStartTime || record.overtimeStart || '',
              overtimeEnd: record.OvertimeEndTime || record.overtimeEnd || '',
              notes: record.Notes || record.notes || ''
            };
          });
          setRecords(mappedRecords);
        }
      } else {
        console.error('Check-out failed:', response);
        toast.error('Lỗi khi chấm công ra');
      }
    } catch (error: any) {
      console.error('Check out error:', error);
      console.error('Error details:', error.response?.data);
      toast.error('Lỗi khi chấm công ra');
    } finally {
      setLoading(false);
    }
  };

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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quản lý chấm công</h1>
              <p className="mt-2 text-gray-600">Theo dõi và quản lý chấm công nhân viên</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => handleOpenEmployeeSelection('checkin')}
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center space-x-2"
                title="Chọn nhân viên để chấm công vào"
              >
                <ClockIcon className="h-5 w-5" />
                <span>Chấm công vào</span>
              </button>
              <button
                onClick={() => handleOpenEmployeeSelection('checkout')}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
                title="Chọn nhân viên để chấm công ra"
              >
                <ClockIcon className="h-5 w-5" />
                <span>Chấm công ra</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Bản ghi chấm công</h3>
            <p className="text-gray-600">Tổng cộng: {filteredRecords.length} bản ghi</p>
          </div>
          
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lọc theo ngày</label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lọc theo phòng ban</label>
              <input
                type="text"
                placeholder="Nhập tên phòng ban..."
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lọc theo trạng thái</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="present">Có mặt</option>
                <option value="absent">Vắng mặt</option>
                <option value="late">Muộn</option>
                <option value="leave">Nghỉ phép</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => {
                  setDateFilter(new Date().toISOString().split('T')[0]); // Reset to today
                  setDepartmentFilter('');
                  setStatusFilter('');
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Về hôm nay
              </button>
            </div>
          </div>
          
          {/* Hướng dẫn sử dụng */}
          {selectedEmployees.size === 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-blue-700">
                    <strong>Hướng dẫn:</strong> Chọn nhân viên bằng checkbox ở cột đầu tiên, sau đó sử dụng các nút "Chấm công vào/ra" ở trên để thực hiện hành động hàng loạt.
                  </p>
                </div>
              </div>
            </div>
          )}
          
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
                      <input
                        type="checkbox"
                        checked={selectedEmployees.size === employees.length && employees.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleSelectAll();
                          } else {
                            handleDeselectAll();
                          }
                        }}
                        className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                      />
                    </th>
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
                  {currentRecords.map((record, index) => (
                    <tr key={`${record.id}-${record.userId}-${index}`} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedEmployees.has(record.userId?.toString() || '')}
                          onChange={(e) => handleEmployeeSelection(record.userId?.toString() || '', e.target.checked)}
                          className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                        />
                      </td>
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

          {/* Pagination */}
          {filteredRecords.length > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-700">
                Hiển thị {startIndex + 1} đến {Math.min(endIndex, filteredRecords.length)} trong tổng số {filteredRecords.length} bản ghi
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Trước
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 text-sm border rounded-md ${
                      currentPage === page
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sau
                </button>
              </div>
          </div>
          )}
            </div>
                </div>

        {/* Check In Modal */}
        {showCheckInModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Chấm công vào</h3>
              <p className="text-gray-600 mb-6">Xác nhận chấm công vào làm?</p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowCheckInModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Hủy
                </button>
                <button
                  onClick={handleCheckIn}
                  disabled={loading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {loading ? 'Đang xử lý...' : 'Xác nhận'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Check Out Modal */}
        {showCheckOutModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Chấm công ra</h3>
              <p className="text-gray-600 mb-6">Xác nhận chấm công ra về?</p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowCheckOutModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Hủy
                </button>
                <button
                  onClick={handleCheckOut}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Đang xử lý...' : 'Xác nhận'}
                </button>
              </div>
            </div>
          </div>
        )}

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
                  <label key={employee.Id || employee.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                    <input
                      type="checkbox"
                      checked={selectedEmployees.has((employee.Id || employee.id).toString())}
                      onChange={(e) => handleEmployeeSelection((employee.Id || employee.id).toString(), e.target.checked)}
                      className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">
                        {employee.Name || employee.name || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {employee.Department || employee.department || 'N/A'} - {employee.Position || employee.position || 'N/A'}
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
                </div>
  );
};

export default Attendance;
