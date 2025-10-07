import React, { useState, useEffect } from 'react';
import { XIcon, Search, CheckIcon, XCircleIcon } from 'lucide-react';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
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
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [historicalAttendance, setHistoricalAttendance] = useState<any[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());

  // Load attendance data when component mounts or selectedDate changes
  useEffect(() => {
    loadAttendanceForDate(selectedDate);
  }, [selectedDate]);

  // Filter employees based on search query
  const filteredEmployees = employees.filter(employee => 
    (employee.Name || employee.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
    (employee.Id || employee.id || '').toString().toLowerCase().includes(searchQuery.toLowerCase())
  );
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

  // Handle attendance status change
  const handleStatusChange = (employeeId: string, status: string) => {
    // Update local state only
    setAttendanceData(prev => {
      const existing = prev.find(item => item.employeeId === employeeId);
      if (existing) {
        return prev.map(item => 
          item.employeeId === employeeId ? { ...item, status } : item
        );
      } else {
        // Get current data from existing attendance data if available
        const currentRecord = prev.find(item => item.employeeId === employeeId);
        return [...prev, { 
          employeeId, 
          status, 
          checkInTime: currentRecord?.checkInTime || '',
          checkOutTime: currentRecord?.checkOutTime || '',
          overtimeHours: currentRecord?.overtimeHours || 0,
          overtimeStartTime: currentRecord?.overtimeStartTime || '',
          overtimeEndTime: currentRecord?.overtimeEndTime || '',
          notes: currentRecord?.notes || '',
          date: selectedDate 
        }];
      }
    });
  };

  // Save attendance data
  const handleSaveAttendance = async (employeeId: string) => {
    try {
      setIsLoading(true);
      const attendance = attendanceData.find(item => item.employeeId === employeeId);
      
      if (!attendance) {
        toast.error('Vui lòng chọn trạng thái chấm công');
        return;
      }

      // Get current data from historical data to preserve existing data
      const historicalRecord = historicalAttendance.find((h: any) => h.userId.toString() === employeeId);
      
      // Prepare data to save, preserving existing data from database
      const dataToSave = {
        userId: parseInt(employeeId),
        checkInTime: attendance.checkInTime || historicalRecord?.checkIn || null,
        checkOutTime: attendance.checkOutTime || historicalRecord?.checkOut || null,
        overtimeHours: attendance.overtimeHours || historicalRecord?.overtime || 0,
        overtimeStartTime: attendance.overtimeStartTime || historicalRecord?.overtimeStartTime || null,
        overtimeEndTime: attendance.overtimeEndTime || historicalRecord?.overtimeEndTime || null,
        notes: attendance.notes || historicalRecord?.notes || null,
        status: attendance.status || 'present',
        date: selectedDate
      };

      // Save to database via API
      const response = await apiService.post('/attendance/records', dataToSave);

      if ((response as any).success) {
        toast.success('Lưu dữ liệu chấm công thành công!');
        
        // Update local state with saved data to keep it in sync
        setAttendanceData(prev => 
          prev.map(item => 
            item.employeeId === employeeId 
              ? { ...item, ...dataToSave, employeeId: employeeId.toString() }
              : item
          )
        );
      } else {
        toast.error('Lỗi khi lưu dữ liệu chấm công');
      }
    } catch (error) {
      console.error('Error saving attendance:', error);
      toast.error('Có lỗi xảy ra khi lưu dữ liệu chấm công');
    } finally {
      setIsLoading(false);
    }
  };

  // Load attendance data for selected date
  const loadAttendanceForDate = async (date: string) => {
    try {
      setIsLoading(true);
      
      // Load from database via API
      try {
        const response = await apiService.get(`/attendance/records?date=${date}`) as any;
        if (response.success && response.data) {
          setHistoricalAttendance(response.data);
          const historicalData = response.data.map((record: any) => ({
            employeeId: record.userId.toString(),
            checkInTime: record.checkIn || '',
            checkOutTime: record.checkOut || '',
            status: record.status || 'present', // Use status from database
            overtimeHours: record.overtime || 0,
            overtimeStartTime: record.overtimeStartTime || '',
            overtimeEndTime: record.overtimeEndTime || '',
            notes: record.notes || '',
            date: date
          }));
                  setAttendanceData(historicalData);
        } else {
          setHistoricalAttendance([]);
          setAttendanceData([]);
        }
      } catch (apiError) {
        console.error('Error loading attendance from database:', apiError);
        setHistoricalAttendance([]);
        setAttendanceData([]);
      }
    } catch (error) {
      console.error('Error loading attendance for date:', error);
      setHistoricalAttendance([]);
      setAttendanceData([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Save all attendance data
  const handleSaveAllAttendance = async () => {
    try {
      setIsLoading(true);
      let successCount = 0;
      let errorCount = 0;

      for (const attendance of attendanceData) {
        try {
          // Get current data from historical data to preserve existing data
          const historicalRecord = historicalAttendance.find((h: any) => h.userId.toString() === attendance.employeeId);
          
          // Prepare data to save, preserving existing data from database
          const dataToSave = {
            userId: parseInt(attendance.employeeId),
            checkInTime: attendance.checkInTime || historicalRecord?.checkIn || null,
            checkOutTime: attendance.checkOutTime || historicalRecord?.checkOut || null,
            overtimeHours: attendance.overtimeHours || historicalRecord?.overtime || 0,
            overtimeStartTime: attendance.overtimeStartTime || historicalRecord?.overtimeStartTime || null,
            overtimeEndTime: attendance.overtimeEndTime || historicalRecord?.overtimeEndTime || null,
            notes: attendance.notes || historicalRecord?.notes || null,
            status: attendance.status || 'present',
            date: selectedDate
          };

          const response = await apiService.post('/attendance/records', dataToSave);

          if ((response as any).success) {
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error) {
          console.error(`Error saving attendance for employee ${attendance.employeeId}:`, error);
          errorCount++;
        }
      }

      if (successCount > 0) {
        toast.success(`Đã lưu thành công ${successCount} bản ghi chấm công!`);
        // Don't reload immediately to avoid data jumping
      }
      if (errorCount > 0) {
        toast.error(`Có ${errorCount} bản ghi lưu thất bại`);
      }
    } catch (error) {
      console.error('Error saving all attendance:', error);
      toast.error('Có lỗi xảy ra khi lưu dữ liệu chấm công');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle employee selection
  const handleEmployeeSelection = (employeeId: string, isSelected: boolean) => {
    setSelectedEmployees(prev => {
      const newSet = new Set(prev);
      if (isSelected) {
        newSet.add(employeeId);
      } else {
        newSet.delete(employeeId);
      }
      return newSet;
    });
  };

  // Select all employees
  const handleSelectAll = () => {
    setSelectedEmployees(new Set(employees.map(emp => emp.id)));
  };

  // Deselect all employees
  const handleDeselectAll = () => {
    setSelectedEmployees(new Set());
  };

  // Check in selected employees
  const handleCheckInSelected = async () => {
    if (selectedEmployees.size === 0) {
      toast.error('Vui lòng chọn ít nhất một nhân viên');
      return;
    }

    try {
      setIsLoading(true);
      const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' });
      let successCount = 0;
      let errorCount = 0;
      
      for (const employeeId of selectedEmployees) {
        try {
          // Check if already checked in today
          const existingRecord = attendanceData.find(item => 
            item.employeeId === employeeId && 
            item.checkInTime && 
            item.checkInTime !== ''
          );
          
          if (existingRecord) {
            toast.warning(`Nhân viên ${employeeId} đã chấm công vào hôm nay`);
            errorCount++;
            continue;
          }

          const response = await apiService.post('/attendance/check-in', {
            userId: parseInt(employeeId),
            checkInTime: currentTime,
            date: selectedDate
          });
          
          if ((response as any).success) {
            // Update local state
            setAttendanceData(prev => {
              const existing = prev.find(item => item.employeeId === employeeId);
              if (existing) {
                return prev.map(item => 
                  item.employeeId === employeeId ? { ...item, checkInTime: currentTime } : item
                );
              } else {
                return [...prev, { 
                  employeeId, 
                  checkInTime: currentTime,
                  checkOutTime: '',
                  status: 'present',
                  overtimeHours: 0,
                  overtimeStartTime: '',
                  overtimeEndTime: '',
                  notes: '',
                  date: selectedDate 
                }];
              }
            });
            successCount++;
          } else {
            toast.error(`Lỗi chấm công vào cho nhân viên ${employeeId}`);
            errorCount++;
          }
        } catch (error: any) {
          console.error(`Error checking in employee ${employeeId}:`, error);
          if (error.response?.data?.message) {
            toast.error(`Nhân viên ${employeeId}: ${error.response.data.message}`);
          } else {
            toast.error(`Lỗi chấm công vào cho nhân viên ${employeeId}`);
          }
          errorCount++;
        }
      }
      
      if (successCount > 0) {
        toast.success(`Đã chấm công vào cho ${successCount} nhân viên`);
      }
      if (errorCount > 0) {
        toast.error(`${errorCount} nhân viên không thể chấm công vào`);
      }
    } catch (error) {
      console.error('Error checking in employees:', error);
      toast.error('Có lỗi xảy ra khi chấm công vào');
    } finally {
      setIsLoading(false);
    }
  };

  // Check out selected employees
  const handleCheckOutSelected = async () => {
    if (selectedEmployees.size === 0) {
      toast.error('Vui lòng chọn ít nhất một nhân viên');
      return;
    }

    try {
      setIsLoading(true);
      const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' });
      let successCount = 0;
      let errorCount = 0;
      
      for (const employeeId of selectedEmployees) {
        try {
          const response = await apiService.post('/attendance/check-out', {
            userId: parseInt(employeeId),
            checkOutTime: currentTime,
            date: selectedDate
          });
          
          if ((response as any).success) {
            // Update local state
            setAttendanceData(prev => {
              const existing = prev.find(item => item.employeeId === employeeId);
              if (existing) {
                return prev.map(item => 
                  item.employeeId === employeeId ? { ...item, checkOutTime: currentTime } : item
                );
              } else {
                return [...prev, { 
                  employeeId, 
                  checkInTime: '',
                  checkOutTime: currentTime,
                  status: 'present',
                  overtimeHours: 0,
                  overtimeStartTime: '',
                  overtimeEndTime: '',
                  notes: '',
                  date: selectedDate 
                }];
              }
            });
            successCount++;
          } else {
            toast.error(`Lỗi chấm công ra cho nhân viên ${employeeId}`);
            errorCount++;
          }
        } catch (error: any) {
          console.error(`Error checking out employee ${employeeId}:`, error);
          if (error.response?.data?.message) {
            toast.error(`Nhân viên ${employeeId}: ${error.response.data.message}`);
          } else {
            toast.error(`Lỗi chấm công ra cho nhân viên ${employeeId}`);
          }
          errorCount++;
        }
      }
      
      if (successCount > 0) {
        toast.success(`Đã chấm công ra cho ${successCount} nhân viên`);
      }
      if (errorCount > 0) {
        toast.error(`${errorCount} nhân viên không thể chấm công ra`);
      }
    } catch (error) {
      console.error('Error checking out employees:', error);
      toast.error('Có lỗi xảy ra khi chấm công ra');
    } finally {
      setIsLoading(false);
    }
  };

  // Start overtime for selected employees
  const handleOvertimeStartSelected = async () => {
    if (selectedEmployees.size === 0) {
      toast.error('Vui lòng chọn ít nhất một nhân viên');
      return;
    }

    try {
      setIsLoading(true);
      const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' });
      let successCount = 0;
      let errorCount = 0;
      
      for (const employeeId of selectedEmployees) {
        try {
          // Check if already started overtime today
          const existingRecord = attendanceData.find(item => 
            item.employeeId === employeeId && 
            item.overtimeStartTime && 
            item.overtimeStartTime !== ''
          );
          
          if (existingRecord) {
            toast.warning(`Nhân viên ${employeeId} đã bắt đầu tăng ca hôm nay`);
            errorCount++;
            continue;
          }

          // Update local state
          setAttendanceData(prev => {
            const existing = prev.find(item => item.employeeId === employeeId);
            if (existing) {
              const updatedItem = { ...existing, overtimeStartTime: currentTime };
              
              // Calculate overtime hours if both start and end times exist
              if (updatedItem.overtimeStartTime && updatedItem.overtimeEndTime) {
                const calculatedHours = calculateOvertimeHours(updatedItem.overtimeStartTime, updatedItem.overtimeEndTime);
                updatedItem.overtimeHours = calculatedHours;
              }
              
              return prev.map(item => 
                item.employeeId === employeeId ? updatedItem : item
              );
            } else {
              const newItem = { 
                employeeId, 
                checkInTime: '',
                checkOutTime: '',
                status: 'present',
                overtimeHours: 0,
                overtimeStartTime: currentTime,
                overtimeEndTime: '',
                notes: '',
                date: selectedDate 
              };
              
              // Calculate overtime hours if both start and end times exist
              if (newItem.overtimeStartTime && newItem.overtimeEndTime) {
                const calculatedHours = calculateOvertimeHours(newItem.overtimeStartTime, newItem.overtimeEndTime);
                newItem.overtimeHours = calculatedHours;
              }
              
              return [...prev, newItem];
            }
          });
          successCount++;
        } catch (error) {
          console.error(`Error starting overtime for employee ${employeeId}:`, error);
          toast.error(`Lỗi bắt đầu tăng ca cho nhân viên ${employeeId}`);
          errorCount++;
        }
      }
      
      if (successCount > 0) {
        toast.success(`Đã bắt đầu tăng ca cho ${successCount} nhân viên`);
      }
      if (errorCount > 0) {
        toast.error(`${errorCount} nhân viên không thể bắt đầu tăng ca`);
      }
    } catch (error) {
      console.error('Error starting overtime:', error);
      toast.error('Có lỗi xảy ra khi bắt đầu tăng ca');
    } finally {
      setIsLoading(false);
    }
  };

  // End overtime for selected employees
  const handleOvertimeEndSelected = async () => {
    if (selectedEmployees.size === 0) {
      toast.error('Vui lòng chọn ít nhất một nhân viên');
      return;
    }

    try {
      setIsLoading(true);
      const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' });
      let successCount = 0;
      let errorCount = 0;
      
      for (const employeeId of selectedEmployees) {
        try {
          // Check if already ended overtime today
          const existingRecord = attendanceData.find(item => 
            item.employeeId === employeeId && 
            item.overtimeEndTime && 
            item.overtimeEndTime !== ''
          );
          
          if (existingRecord) {
            toast.warning(`Nhân viên ${employeeId} đã kết thúc tăng ca hôm nay`);
            errorCount++;
            continue;
          }

          // Check if not started overtime yet
          const startRecord = attendanceData.find(item => 
            item.employeeId === employeeId && 
            item.overtimeStartTime && 
            item.overtimeStartTime !== ''
          );
          
          if (!startRecord) {
            toast.warning(`Nhân viên ${employeeId} chưa bắt đầu tăng ca hôm nay`);
            errorCount++;
            continue;
          }

          // Update local state
          setAttendanceData(prev => {
            const existing = prev.find(item => item.employeeId === employeeId);
            if (existing) {
              const updatedItem = { ...existing, overtimeEndTime: currentTime };
              
              // Calculate overtime hours if both start and end times exist
              if (updatedItem.overtimeStartTime && updatedItem.overtimeEndTime) {
                const startTime = updatedItem.overtimeStartTime;
                const endTime = updatedItem.overtimeEndTime;
                const calculatedHours = calculateOvertimeHours(startTime, endTime);
                updatedItem.overtimeHours = calculatedHours;
              }
              
              return prev.map(item => 
                item.employeeId === employeeId ? updatedItem : item
              );
            } else {
              const newItem = { 
                employeeId, 
                checkInTime: '',
                checkOutTime: '',
                status: 'present',
                overtimeHours: 0,
                overtimeStartTime: '',
                overtimeEndTime: currentTime,
                notes: '',
                date: selectedDate 
              };
              
              // Calculate overtime hours if both start and end times exist
              if (newItem.overtimeStartTime && newItem.overtimeEndTime) {
                const calculatedHours = calculateOvertimeHours(newItem.overtimeStartTime, newItem.overtimeEndTime);
                newItem.overtimeHours = calculatedHours;
              }
              
              return [...prev, newItem];
            }
          });
          successCount++;
        } catch (error) {
          console.error(`Error ending overtime for employee ${employeeId}:`, error);
          toast.error(`Lỗi kết thúc tăng ca cho nhân viên ${employeeId}`);
          errorCount++;
        }
      }
      
      if (successCount > 0) {
        toast.success(`Đã kết thúc tăng ca cho ${successCount} nhân viên`);
      }
      if (errorCount > 0) {
        toast.error(`${errorCount} nhân viên không thể kết thúc tăng ca`);
      }
    } catch (error) {
      console.error('Error ending overtime:', error);
      toast.error('Có lỗi xảy ra khi kết thúc tăng ca');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate overtime hours from start and end times
  const calculateOvertimeHours = (startTime: string, endTime: string): number => {
    if (!startTime || !endTime) return 0;
    
    try {
      const [startHour, startMinute] = startTime.split(':').map(Number);
      const [endHour, endMinute] = endTime.split(':').map(Number);
      
      const startMinutes = startHour * 60 + startMinute;
      const endMinutes = endHour * 60 + endMinute;
      
      // Handle case where end time is next day (overtime past midnight)
      let diffMinutes = endMinutes - startMinutes;
      if (diffMinutes < 0) {
        diffMinutes += 24 * 60; // Add 24 hours
      }
      
      return Math.round((diffMinutes / 60) * 100) / 100; // Round to 2 decimal places
    } catch (error) {
      console.error('Error calculating overtime hours:', error);
      return 0;
    }
  };

  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-7xl max-h-[95vh] overflow-y-auto">
        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
          <h2 className="text-lg font-semibold">Quản lý điểm danh</h2>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <button
                onClick={handleCheckInSelected}
                disabled={isLoading || selectedEmployees.size === 0}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 px-3 py-1 rounded text-sm font-medium"
                title={selectedEmployees.size === 0 ? "Vui lòng chọn nhân viên trước" : `Chấm công vào cho ${selectedEmployees.size} nhân viên`}
              >
                Chấm công vào ({selectedEmployees.size})
              </button>
              <button
                onClick={handleCheckOutSelected}
                disabled={isLoading || selectedEmployees.size === 0}
                className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 px-3 py-1 rounded text-sm font-medium"
                title={selectedEmployees.size === 0 ? "Vui lòng chọn nhân viên trước" : `Chấm công ra cho ${selectedEmployees.size} nhân viên`}
              >
                Chấm công ra ({selectedEmployees.size})
              </button>
              <button
                onClick={handleOvertimeStartSelected}
                disabled={isLoading || selectedEmployees.size === 0}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 px-3 py-1 rounded text-sm font-medium"
              >
                Bắt đầu tăng ca ({selectedEmployees.size})
              </button>
              <button
                onClick={handleOvertimeEndSelected}
                disabled={isLoading || selectedEmployees.size === 0}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 px-3 py-1 rounded text-sm font-medium"
              >
                Kết thúc tăng ca ({selectedEmployees.size})
              </button>
            </div>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
          </div>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center space-x-4">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày
                </label>
                <input 
                  type="date" 
                  id="date" 
                  value={selectedDate} 
                  onChange={e => {
                    setSelectedDate(e.target.value);
                    loadAttendanceForDate(e.target.value);
                  }} 
                  className="block w-40 rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-1.5"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSelectAll}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
                >
                  Chọn tất cả
                </button>
                <button
                  onClick={handleDeselectAll}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
                >
                  Bỏ chọn tất cả
                </button>
                <span className="text-sm text-gray-600">
                  Đã chọn: {selectedEmployees.size}/{employees.length}
                </span>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none h-5 w-5 text-gray-400" />
              <input type="text" placeholder="Tìm kiếm nhân viên..." className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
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
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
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
                    Bắt đầu tăng ca
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kết thúc tăng ca
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ghi chú
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEmployees.map(employee => {
                const record = attendanceData.find(a => a.employeeId === employee.id.toString() || a.employeeId === employee.id);
                return <tr key={employee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedEmployees.has(employee.id.toString())}
                          onChange={(e) => handleEmployeeSelection(employee.id.toString(), e.target.checked)}
                          className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {employee.Name || employee.name || 'N/A'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {employee.Id || employee.id || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {employee.Department || employee.department || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2 items-center">
                          <select 
                            key={`checkin-hour-${employee.id}-${selectedDate}-${record?.checkInTime || 'empty'}`}
                            className="border border-gray-300 rounded px-2 py-2 w-16 text-sm text-center font-medium"
                            defaultValue={record?.checkInTime && record.checkInTime !== '' ? record.checkInTime.split(':')[0] : ''}
                            onChange={(e) => {
                              const hour = e.target.value;
                              const minute = attendanceData.find(a => a.employeeId === employee.id)?.checkInTime?.split(':')[1] || '00';
                              const value = `${hour}:${minute}`;
                              setAttendanceData(prev => {
                                const existing = prev.find(item => item.employeeId === employee.id);
                                if (existing) {
                                  return prev.map(item => 
                                    item.employeeId === employee.id ? { ...item, checkInTime: value } : item
                                  );
                                } else {
                                  // Preserve existing data when creating new record
                                  return [...prev, { 
                                    employeeId: employee.id, 
                                    checkInTime: value,
                                    checkOutTime: record?.checkOutTime || '',
                                    status: record?.status || 'present',
                                    overtimeHours: record?.overtimeHours || 0,
                                    overtimeStartTime: record?.overtimeStartTime || '',
                                    overtimeEndTime: record?.overtimeEndTime || '',
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  }];
                                }
                              });
                            }}
                          >
                            <option value="">--</option>
                            {Array.from({ length: 24 }, (_, i) => (
                              <option key={i} value={i.toString().padStart(2, '0')}>
                                {i.toString().padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                          <span className="text-lg font-bold">:</span>
                          <select 
                            key={`checkin-minute-${employee.id}-${selectedDate}-${record?.checkInTime || 'empty'}`}
                            className="border border-gray-300 rounded px-2 py-2 w-16 text-sm text-center font-medium"
                            defaultValue={record?.checkInTime && record.checkInTime !== '' ? record.checkInTime.split(':')[1] : ''}
                            onChange={(e) => {
                              const minute = e.target.value;
                              const hour = attendanceData.find(a => a.employeeId === employee.id)?.checkInTime?.split(':')[0] || '00';
                              const value = `${hour}:${minute}`;
                              setAttendanceData(prev => {
                                const existing = prev.find(item => item.employeeId === employee.id);
                                if (existing) {
                                  return prev.map(item => 
                                    item.employeeId === employee.id ? { ...item, checkInTime: value } : item
                                  );
                                } else {
                                  // Preserve existing data when creating new record
                                  return [...prev, { 
                                    employeeId: employee.id, 
                                    checkInTime: value,
                                    checkOutTime: record?.checkOutTime || '',
                                    status: record?.status || 'present',
                                    overtimeHours: record?.overtimeHours || 0,
                                    overtimeStartTime: record?.overtimeStartTime || '',
                                    overtimeEndTime: record?.overtimeEndTime || '',
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  }];
                                }
                              });
                            }}
                          >
                            <option value="">--</option>
                            {Array.from({ length: 60 }, (_, i) => (
                              <option key={i} value={i.toString().padStart(2, '0')}>
                                {i.toString().padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2 items-center">
                          <select 
                            key={`checkout-hour-${employee.id}-${selectedDate}-${record?.checkOutTime || 'empty'}`}
                            className="border border-gray-300 rounded px-2 py-2 w-16 text-sm text-center font-medium"
                            defaultValue={record?.checkOutTime && record.checkOutTime !== '' ? record.checkOutTime.split(':')[0] : ''}
                            onChange={(e) => {
                              const hour = e.target.value;
                              const minute = attendanceData.find(a => a.employeeId === employee.id)?.checkOutTime?.split(':')[1] || '00';
                              const value = `${hour}:${minute}`;
                              setAttendanceData(prev => {
                                const existing = prev.find(item => item.employeeId === employee.id);
                                if (existing) {
                                  return prev.map(item => 
                                    item.employeeId === employee.id ? { ...item, checkOutTime: value } : item
                                  );
                                } else {
                                  // Preserve existing data when creating new record
                                  return [...prev, { 
                                    employeeId: employee.id, 
                                    checkInTime: record?.checkInTime || '',
                                    checkOutTime: value,
                                    status: record?.status || 'present',
                                    overtimeHours: record?.overtimeHours || 0,
                                    overtimeStartTime: record?.overtimeStartTime || '',
                                    overtimeEndTime: record?.overtimeEndTime || '',
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  }];
                                }
                              });
                            }}
                          >
                            <option value="">--</option>
                            {Array.from({ length: 24 }, (_, i) => (
                              <option key={i} value={i.toString().padStart(2, '0')}>
                                {i.toString().padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                          <span className="text-lg font-bold">:</span>
                          <select 
                            key={`checkout-minute-${employee.id}-${selectedDate}-${record?.checkOutTime || 'empty'}`}
                            className="border border-gray-300 rounded px-2 py-2 w-16 text-sm text-center font-medium"
                            defaultValue={record?.checkOutTime && record.checkOutTime !== '' ? record.checkOutTime.split(':')[1] : ''}
                            onChange={(e) => {
                              const minute = e.target.value;
                              const hour = attendanceData.find(a => a.employeeId === employee.id)?.checkOutTime?.split(':')[0] || '00';
                              const value = `${hour}:${minute}`;
                              setAttendanceData(prev => {
                                const existing = prev.find(item => item.employeeId === employee.id);
                                if (existing) {
                                  return prev.map(item => 
                                    item.employeeId === employee.id ? { ...item, checkOutTime: value } : item
                                  );
                                } else {
                                  // Preserve existing data when creating new record
                                  return [...prev, { 
                                    employeeId: employee.id, 
                                    checkInTime: record?.checkInTime || '',
                                    checkOutTime: value,
                                    status: record?.status || 'present',
                                    overtimeHours: record?.overtimeHours || 0,
                                    overtimeStartTime: record?.overtimeStartTime || '',
                                    overtimeEndTime: record?.overtimeEndTime || '',
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  }];
                                }
                              });
                            }}
                          >
                            <option value="">--</option>
                            {Array.from({ length: 60 }, (_, i) => (
                              <option key={i} value={i.toString().padStart(2, '0')}>
                                {i.toString().padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select 
                          key={`status-${employee.id}-${selectedDate}-${record?.status || 'empty'}`}
                          className="border border-gray-300 rounded px-2 py-1 text-sm" 
                          defaultValue={record?.status || 'present'}
                          onChange={(e) => handleStatusChange(employee.id, e.target.value)}
                        >
                          <option value="present">Có mặt</option>
                          <option value="absent">Vắng mặt</option>
                          <option value="late">Đi trễ</option>
                          <option value="leave">Nghỉ phép</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input 
                          type="number" 
                          step="0.5" 
                          min="0" 
                          key={`overtime-${employee.id}-${selectedDate}-${record?.overtimeHours || 'empty'}`}
                          className="border border-gray-300 rounded px-2 py-1 w-16 text-sm" 
                          defaultValue={record?.overtimeHours || 0}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            setAttendanceData(prev => {
                              const existing = prev.find(item => item.employeeId === employee.id);
                              if (existing) {
                                return prev.map(item => 
                                  item.employeeId === employee.id ? { ...item, overtimeHours: value } : item
                                );
                              } else {
                                // Preserve existing data when creating new record
                                  return [...prev, { 
                                    employeeId: employee.id, 
                                    checkInTime: record?.checkInTime || '',
                                    checkOutTime: record?.checkOutTime || '',
                                    status: record?.status || 'present',
                                    overtimeHours: value, 
                                    overtimeStartTime: record?.overtimeStartTime || '',
                                    overtimeEndTime: record?.overtimeEndTime || '',
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  }];
                              }
                            });
                          }}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2 items-center">
                          <select 
                            key={`overtime-start-hour-${employee.id}-${selectedDate}-${record?.overtimeStartTime || 'empty'}`}
                            className="border border-gray-300 rounded px-2 py-2 w-16 text-sm text-center font-medium"
                            defaultValue={record?.overtimeStartTime && record.overtimeStartTime !== '' ? record.overtimeStartTime.split(':')[0] : ''}
                            onChange={(e) => {
                              const hour = e.target.value;
                              const minute = attendanceData.find(a => a.employeeId === employee.id)?.overtimeStartTime?.split(':')[1] || '00';
                              const value = `${hour}:${minute}`;
                              setAttendanceData(prev => {
                                const existing = prev.find(item => item.employeeId === employee.id);
                                if (existing) {
                                  const updatedItem = { ...existing, overtimeStartTime: value };
                                  
                                  // Calculate overtime hours if both start and end times exist
                                  if (updatedItem.overtimeStartTime && updatedItem.overtimeEndTime) {
                                    const calculatedHours = calculateOvertimeHours(updatedItem.overtimeStartTime, updatedItem.overtimeEndTime);
                                    updatedItem.overtimeHours = calculatedHours;
                                  }
                                  
                                  return prev.map(item => 
                                    item.employeeId === employee.id ? updatedItem : item
                                  );
                                } else {
                                  const newItem = { 
                                    employeeId: employee.id, 
                                    checkInTime: record?.checkInTime || '',
                                    checkOutTime: record?.checkOutTime || '',
                                    status: record?.status || 'present',
                                    overtimeHours: record?.overtimeHours || 0,
                                    overtimeStartTime: value,
                                    overtimeEndTime: record?.overtimeEndTime || '',
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  };
                                  
                                  // Calculate overtime hours if both start and end times exist
                                  if (newItem.overtimeStartTime && newItem.overtimeEndTime) {
                                    const calculatedHours = calculateOvertimeHours(newItem.overtimeStartTime, newItem.overtimeEndTime);
                                    newItem.overtimeHours = calculatedHours;
                                  }
                                  
                                  return [...prev, newItem];
                                }
                              });
                            }}
                          >
                            <option value="">--</option>
                            {Array.from({ length: 24 }, (_, i) => (
                              <option key={i} value={i.toString().padStart(2, '0')}>
                                {i.toString().padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                          <span className="text-lg font-bold">:</span>
                          <select 
                            key={`overtime-start-minute-${employee.id}-${selectedDate}-${record?.overtimeStartTime || 'empty'}`}
                            className="border border-gray-300 rounded px-2 py-2 w-16 text-sm text-center font-medium"
                            defaultValue={record?.overtimeStartTime && record.overtimeStartTime !== '' ? record.overtimeStartTime.split(':')[1] : ''}
                            onChange={(e) => {
                              const minute = e.target.value;
                              const hour = attendanceData.find(a => a.employeeId === employee.id)?.overtimeStartTime?.split(':')[0] || '00';
                              const value = `${hour}:${minute}`;
                              setAttendanceData(prev => {
                                const existing = prev.find(item => item.employeeId === employee.id);
                                if (existing) {
                                  const updatedItem = { ...existing, overtimeStartTime: value };
                                  
                                  // Calculate overtime hours if both start and end times exist
                                  if (updatedItem.overtimeStartTime && updatedItem.overtimeEndTime) {
                                    const calculatedHours = calculateOvertimeHours(updatedItem.overtimeStartTime, updatedItem.overtimeEndTime);
                                    updatedItem.overtimeHours = calculatedHours;
                                  }
                                  
                                  return prev.map(item => 
                                    item.employeeId === employee.id ? updatedItem : item
                                  );
                                } else {
                                  const newItem = { 
                                    employeeId: employee.id, 
                                    checkInTime: record?.checkInTime || '',
                                    checkOutTime: record?.checkOutTime || '',
                                    status: record?.status || 'present',
                                    overtimeHours: record?.overtimeHours || 0,
                                    overtimeStartTime: value,
                                    overtimeEndTime: record?.overtimeEndTime || '',
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  };
                                  
                                  // Calculate overtime hours if both start and end times exist
                                  if (newItem.overtimeStartTime && newItem.overtimeEndTime) {
                                    const calculatedHours = calculateOvertimeHours(newItem.overtimeStartTime, newItem.overtimeEndTime);
                                    newItem.overtimeHours = calculatedHours;
                                  }
                                  
                                  return [...prev, newItem];
                                }
                              });
                            }}
                          >
                            <option value="">--</option>
                            {Array.from({ length: 60 }, (_, i) => (
                              <option key={i} value={i.toString().padStart(2, '0')}>
                                {i.toString().padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2 items-center">
                          <select 
                            key={`overtime-end-hour-${employee.id}-${selectedDate}-${record?.overtimeEndTime || 'empty'}`}
                            className="border border-gray-300 rounded px-2 py-2 w-16 text-sm text-center font-medium"
                            defaultValue={record?.overtimeEndTime && record.overtimeEndTime !== '' ? record.overtimeEndTime.split(':')[0] : ''}
                            onChange={(e) => {
                              const hour = e.target.value;
                              const minute = attendanceData.find(a => a.employeeId === employee.id)?.overtimeEndTime?.split(':')[1] || '00';
                              const value = `${hour}:${minute}`;
                              setAttendanceData(prev => {
                                const existing = prev.find(item => item.employeeId === employee.id);
                                if (existing) {
                                  const updatedItem = { ...existing, overtimeEndTime: value };
                                  
                                  // Calculate overtime hours if both start and end times exist
                                  if (updatedItem.overtimeStartTime && updatedItem.overtimeEndTime) {
                                    const calculatedHours = calculateOvertimeHours(updatedItem.overtimeStartTime, updatedItem.overtimeEndTime);
                                    updatedItem.overtimeHours = calculatedHours;
                                  }
                                  
                                  return prev.map(item => 
                                    item.employeeId === employee.id ? updatedItem : item
                                  );
                                } else {
                                  const newItem = { 
                                    employeeId: employee.id, 
                                    checkInTime: record?.checkInTime || '',
                                    checkOutTime: record?.checkOutTime || '',
                                    status: record?.status || 'present',
                                    overtimeHours: record?.overtimeHours || 0,
                                    overtimeStartTime: record?.overtimeStartTime || '',
                                    overtimeEndTime: value,
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  };
                                  
                                  // Calculate overtime hours if both start and end times exist
                                  if (newItem.overtimeStartTime && newItem.overtimeEndTime) {
                                    const calculatedHours = calculateOvertimeHours(newItem.overtimeStartTime, newItem.overtimeEndTime);
                                    newItem.overtimeHours = calculatedHours;
                                  }
                                  
                                  return [...prev, newItem];
                                }
                              });
                            }}
                          >
                            <option value="">--</option>
                            {Array.from({ length: 24 }, (_, i) => (
                              <option key={i} value={i.toString().padStart(2, '0')}>
                                {i.toString().padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                          <span className="text-lg font-bold">:</span>
                          <select 
                            key={`overtime-end-minute-${employee.id}-${selectedDate}-${record?.overtimeEndTime || 'empty'}`}
                            className="border border-gray-300 rounded px-2 py-2 w-16 text-sm text-center font-medium"
                            defaultValue={record?.overtimeEndTime && record.overtimeEndTime !== '' ? record.overtimeEndTime.split(':')[1] : ''}
                            onChange={(e) => {
                              const minute = e.target.value;
                              const hour = attendanceData.find(a => a.employeeId === employee.id)?.overtimeEndTime?.split(':')[0] || '00';
                              const value = `${hour}:${minute}`;
                              setAttendanceData(prev => {
                                const existing = prev.find(item => item.employeeId === employee.id);
                                if (existing) {
                                  const updatedItem = { ...existing, overtimeEndTime: value };
                                  
                                  // Calculate overtime hours if both start and end times exist
                                  if (updatedItem.overtimeStartTime && updatedItem.overtimeEndTime) {
                                    const calculatedHours = calculateOvertimeHours(updatedItem.overtimeStartTime, updatedItem.overtimeEndTime);
                                    updatedItem.overtimeHours = calculatedHours;
                                  }
                                  
                                  return prev.map(item => 
                                    item.employeeId === employee.id ? updatedItem : item
                                  );
                                } else {
                                  const newItem = { 
                                    employeeId: employee.id, 
                                    checkInTime: record?.checkInTime || '',
                                    checkOutTime: record?.checkOutTime || '',
                                    status: record?.status || 'present',
                                    overtimeHours: record?.overtimeHours || 0,
                                    overtimeStartTime: record?.overtimeStartTime || '',
                                    overtimeEndTime: value,
                                    notes: record?.notes || '',
                                    date: selectedDate 
                                  };
                                  
                                  // Calculate overtime hours if both start and end times exist
                                  if (newItem.overtimeStartTime && newItem.overtimeEndTime) {
                                    const calculatedHours = calculateOvertimeHours(newItem.overtimeStartTime, newItem.overtimeEndTime);
                                    newItem.overtimeHours = calculatedHours;
                                  }
                                  
                                  return [...prev, newItem];
                                }
                              });
                            }}
                          >
                            <option value="">--</option>
                            {Array.from({ length: 60 }, (_, i) => (
                              <option key={i} value={i.toString().padStart(2, '0')}>
                                {i.toString().padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input 
                          type="text" 
                          key={`notes-${employee.id}-${selectedDate}-${record?.notes || 'empty'}`}
                          className="border border-gray-300 rounded px-2 py-1 w-32 text-sm" 
                          defaultValue={record?.notes || ''}
                          placeholder="Ghi chú..."
                          onChange={(e) => {
                            const value = e.target.value;
                            setAttendanceData(prev => {
                              const existing = prev.find(item => item.employeeId === employee.id);
                              if (existing) {
                                return prev.map(item => 
                                  item.employeeId === employee.id ? { ...item, notes: value } : item
                                );
                              } else {
                                return [...prev, { 
                                  employeeId: employee.id, 
                                  checkInTime: record?.checkInTime || '',
                                  checkOutTime: record?.checkOutTime || '',
                                  status: record?.status || 'present',
                                  overtimeHours: record?.overtimeHours || 0,
                                  overtimeStartTime: record?.overtimeStartTime || '',
                                  overtimeEndTime: record?.overtimeEndTime || '',
                                  notes: value,
                                  date: selectedDate 
                                }];
                              }
                            });
                          }}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button 
                          onClick={() => handleSaveAttendance(employee.id)}
                          disabled={isLoading}
                          className="text-indigo-600 hover:text-indigo-900 mr-3 disabled:opacity-50"
                        >
                          {isLoading ? 'Đang lưu...' : 'Lưu'}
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
            <button 
              onClick={handleSaveAllAttendance}
              disabled={isLoading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {isLoading ? 'Đang lưu...' : 'Lưu tất cả'}
            </button>
          </div>
        </div>
      </div>
    </div>;
};
export default AttendanceModal;