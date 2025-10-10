import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer
} from 'recharts';
import { 
  ArrowTrendingUpIcon, 
  ArrowTrendingDownIcon,
  DocumentArrowDownIcon,
  PrinterIcon,
  EnvelopeIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import apiService from '../services/ApiService';

interface DashboardData {
  totalProduction: {
    value: number;
    change: number;
    completedOrders: number;
    processingOrders: number;
  };
  totalInventory: {
    value: number;
    change: number;
    lowStockProducts: number;
    inventoryValue: number;
  };
  complianceRate: {
    value: number;
    change: number;
    qualityIssues: number;
    totalBatches: number;
  };
  productionCost: {
    value: number;
    change: number;
    materialCost: number;
    costPerTon: number;
  };
}

interface WeeklyData {
  week: string;
  npk: number;
  ure: number;
  dap: number;
}

interface ProductionDetail {
  orderCode: string;
  productName: string;
  quantity: number;
  orderDate: string;
  status: string;
  efficiency: number;
}

interface ImportExportData {
  import: {
    value: number;
    change: number;
    lastMonth: number;
  };
  export: {
    value: number;
    change: number;
    lastMonth: number;
  };
  netStock: number;
}

interface RevenueData {
  revenue: {
    value: number;
    change: number;
    lastMonth: number;
  };
  orders: {
    thisMonth: number;
    lastMonth: number;
    change: number;
  };
}

interface AttendanceData {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  lateToday: number;
  attendanceRate: number;
}

interface TimesheetData {
  totalHours: number;
  totalOvertime: number;
  averageHoursPerDay: number;
  workingDays: number;
}

interface InventoryData {
  totalProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  inventoryValue: number;
}

interface InventoryDetail {
  productName: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unitPrice: number;
  totalValue: number;
  status: string;
}

interface ImportExportWeeklyData {
  week: string;
  import: number;
  export: number;
}

interface RevenueWeeklyData {
  week: string;
  revenue: number;
  orders: number;
}

interface AttendanceWeeklyData {
  week: string;
  present: number;
  absent: number;
  late: number;
}

interface TimesheetWeeklyData {
  week: string;
  totalHours: number;
  overtimeHours: number;
  averageHoursPerDay: number;
}

const Reports: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [productionDetails, setProductionDetails] = useState<ProductionDetail[]>([]);
  const [selectedReportType, setSelectedReportType] = useState('production');
  const [selectedTimeFilter, setSelectedTimeFilter] = useState('thisMonth');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [importExportData, setImportExportData] = useState<ImportExportData | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null);
  const [attendanceData, setAttendanceData] = useState<AttendanceData | null>(null);
  const [timesheetData, setTimesheetData] = useState<TimesheetData | null>(null);
  const [inventoryData, setInventoryData] = useState<InventoryData | null>(null);
  
  // Separate weekly data for different report types
  const [importExportWeeklyData, setImportExportWeeklyData] = useState<ImportExportWeeklyData[]>([]);
  const [revenueWeeklyData, setRevenueWeeklyData] = useState<RevenueWeeklyData[]>([]);
  const [attendanceWeeklyData, setAttendanceWeeklyData] = useState<AttendanceWeeklyData[]>([]);
  const [timesheetWeeklyData, setTimesheetWeeklyData] = useState<TimesheetWeeklyData[]>([]);
  
  // Separate details for different report types
  const [importExportDetails, setImportExportDetails] = useState<any[]>([]);
  const [revenueDetails, setRevenueDetails] = useState<any[]>([]);
  const [attendanceDetails, setAttendanceDetails] = useState<any[]>([]);
  const [timesheetDetails, setTimesheetDetails] = useState<any[]>([]);
  const [inventoryDetails, setInventoryDetails] = useState<InventoryDetail[]>([]);

  useEffect(() => {
    loadDashboardData();
    loadDataForSelectedTab();
  }, [selectedReportType]);

  const loadDataForSelectedTab = () => {
    switch (selectedReportType) {
      case 'production':
        loadWeeklyData();
        loadProductionDetails();
        break;
      case 'inventory':
        loadImportExportData();
        loadImportExportWeeklyData();
        loadImportExportDetails();
        break;
      case 'revenue':
        loadRevenueData();
        loadRevenueWeeklyData();
        loadRevenueDetails();
        break;
      case 'attendance':
        loadAttendanceData();
        loadAttendanceWeeklyData();
        loadAttendanceDetails();
        break;
      case 'timesheet':
        loadTimesheetData();
        loadTimesheetWeeklyData();
        loadTimesheetDetails();
        break;
      case 'stocktake':
        loadInventoryData();
        loadInventoryDetails();
        break;
      default:
        loadWeeklyData();
        loadProductionDetails();
    }
  };

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      // Mock data for now since reports endpoints don't exist yet
      const mockData: DashboardData = {
        totalProduction: {
          value: 1250,
          change: 12.5,
          completedOrders: 45,
          processingOrders: 8
        },
        totalInventory: {
          value: 3200,
          change: -5.2,
          lowStockProducts: 3,
          inventoryValue: 15.8
        },
        complianceRate: {
          value: 98.5,
          change: 2.1,
          qualityIssues: 2,
          totalBatches: 120
        },
        productionCost: {
          value: 8.5,
          change: -3.2,
          materialCost: 6.2,
          costPerTon: 6.8
        }
      };
      setDashboardData(mockData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Lỗi khi tải dữ liệu dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const loadWeeklyData = async () => {
    try {
      // Mock data for weekly production
      const mockWeeklyData: WeeklyData[] = [
        { week: "Tuần 1", npk: 320, ure: 180, dap: 150 },
        { week: "Tuần 2", npk: 380, ure: 220, dap: 180 },
        { week: "Tuần 3", npk: 350, ure: 200, dap: 160 },
        { week: "Tuần 4", npk: 400, ure: 240, dap: 200 }
      ];
      setWeeklyData(mockWeeklyData);
    } catch (error) {
      console.error('Error loading weekly data:', error);
    }
  };

  const loadProductionDetails = async () => {
    try {
      // Mock data for production details
      const mockDetails: ProductionDetail[] = [
        {
          orderCode: "PO-001",
          productName: "NPK 20-10-24",
          quantity: 500,
          orderDate: "2024-01-15",
          status: "completed",
          efficiency: 95
        },
        {
          orderCode: "PO-002", 
          productName: "URE 46-0-0",
          quantity: 300,
          orderDate: "2024-01-16",
          status: "inprogress",
          efficiency: 88
        },
        {
          orderCode: "PO-003",
          productName: "DAP 18-46-0", 
          quantity: 250,
          orderDate: "2024-01-17",
          status: "pending",
          efficiency: 92
        }
      ];
      setProductionDetails(mockDetails);
    } catch (error) {
      console.error('Error loading production details:', error);
    }
  };

  const loadImportExportData = async () => {
    try {
      // Mock data for import/export
      const mockData: ImportExportData = {
        import: {
          value: 1500,
          change: 8.5,
          lastMonth: 1380
        },
        export: {
          value: 1200,
          change: 12.3,
          lastMonth: 1068
        },
        netStock: 300
      };
      setImportExportData(mockData);
    } catch (error) {
      console.error('Error loading import/export data:', error);
    }
  };

  const loadImportExportWeeklyData = async () => {
    try {
      // Mock data for import/export weekly
      const mockData: ImportExportWeeklyData[] = [
        { week: "Tuần 1", import: 400, export: 320 },
        { week: "Tuần 2", import: 450, export: 380 },
        { week: "Tuần 3", import: 380, export: 350 },
        { week: "Tuần 4", import: 420, export: 400 }
      ];
      setImportExportWeeklyData(mockData);
    } catch (error) {
      console.error('Error loading import/export weekly data:', error);
    }
  };

  const loadImportExportDetails = async () => {
    try {
      // Mock data for import/export details
      const mockDetails = [
        { orderCode: "IM-001", productName: "NPK 20-10-24", quantity: 500, orderDate: "2024-01-15", status: "completed", efficiency: 95 },
        { orderCode: "EX-001", productName: "URE 46-0-0", quantity: 300, orderDate: "2024-01-16", status: "completed", efficiency: 88 }
      ];
      setImportExportDetails(mockDetails);
    } catch (error) {
      console.error('Error loading import/export details:', error);
    }
  };

  const loadRevenueData = async () => {
    try {
      // Mock data for revenue
      const mockData: RevenueData = {
        revenue: {
          value: 25.5,
          change: 15.2,
          lastMonth: 22.1
        },
        orders: {
          thisMonth: 45,
          lastMonth: 38,
          change: 18.4
        }
      };
      setRevenueData(mockData);
    } catch (error) {
      console.error('Error loading revenue data:', error);
    }
  };

  const loadRevenueWeeklyData = async () => {
    try {
      // Mock data for revenue weekly
      const mockData: RevenueWeeklyData[] = [
        { week: "Tuần 1", revenue: 6.2, orders: 12 },
        { week: "Tuần 2", revenue: 7.1, orders: 15 },
        { week: "Tuần 3", revenue: 6.8, orders: 14 },
        { week: "Tuần 4", revenue: 7.4, orders: 16 }
      ];
      setRevenueWeeklyData(mockData);
    } catch (error) {
      console.error('Error loading revenue weekly data:', error);
    }
  };

  const loadRevenueDetails = async () => {
    try {
      // Mock data for revenue details
      const mockDetails = [
        { orderCode: "SO-001", productName: "NPK 20-10-24", quantity: 500, orderDate: "2024-01-15", status: "completed", efficiency: 95 },
        { orderCode: "SO-002", productName: "URE 46-0-0", quantity: 300, orderDate: "2024-01-16", status: "completed", efficiency: 88 }
      ];
      setRevenueDetails(mockDetails);
    } catch (error) {
      console.error('Error loading revenue details:', error);
    }
  };

  const loadAttendanceData = async () => {
    try {
      // Mock data for attendance
      const mockData: AttendanceData = {
        totalEmployees: 45,
        presentToday: 42,
        absentToday: 2,
        lateToday: 1,
        attendanceRate: 93.3
      };
      setAttendanceData(mockData);
    } catch (error) {
      console.error('Error loading attendance data:', error);
    }
  };

  const loadAttendanceWeeklyData = async () => {
    try {
      // Mock data for attendance weekly
      const mockData: AttendanceWeeklyData[] = [
        { week: "Tuần 1", present: 42, absent: 2, late: 1 },
        { week: "Tuần 2", present: 44, absent: 1, late: 0 },
        { week: "Tuần 3", present: 43, absent: 2, late: 0 },
        { week: "Tuần 4", present: 45, absent: 0, late: 0 }
      ];
      setAttendanceWeeklyData(mockData);
    } catch (error) {
      console.error('Error loading attendance weekly data:', error);
    }
  };

  const loadAttendanceDetails = async () => {
    try {
      // Mock data for attendance details
      const mockDetails = [
        { orderCode: "EMP-001", productName: "Nguyễn Văn A", quantity: 8, orderDate: "2024-01-15", status: "present", efficiency: 100 },
        { orderCode: "EMP-002", productName: "Trần Thị B", quantity: 7.5, orderDate: "2024-01-15", status: "late", efficiency: 94 }
      ];
      setAttendanceDetails(mockDetails);
    } catch (error) {
      console.error('Error loading attendance details:', error);
    }
  };

  const loadTimesheetData = async () => {
    try {
      // Mock data for timesheet
      const mockData: TimesheetData = {
        totalHours: 1800,
        totalOvertime: 120,
        averageHoursPerDay: 8.2,
        workingDays: 22
      };
      setTimesheetData(mockData);
    } catch (error) {
      console.error('Error loading timesheet data:', error);
    }
  };

  const loadTimesheetWeeklyData = async () => {
    try {
      // Mock data for timesheet weekly
      const mockData: TimesheetWeeklyData[] = [
        { week: "Tuần 1", totalHours: 450, overtimeHours: 30, averageHoursPerDay: 8.2 },
        { week: "Tuần 2", totalHours: 460, overtimeHours: 35, averageHoursPerDay: 8.4 },
        { week: "Tuần 3", totalHours: 440, overtimeHours: 25, averageHoursPerDay: 8.0 },
        { week: "Tuần 4", totalHours: 450, overtimeHours: 30, averageHoursPerDay: 8.2 }
      ];
      setTimesheetWeeklyData(mockData);
    } catch (error) {
      console.error('Error loading timesheet weekly data:', error);
    }
  };

  const loadTimesheetDetails = async () => {
    try {
      // Mock data for timesheet details
      const mockDetails = [
        { orderCode: "TS-001", productName: "Nguyễn Văn A", quantity: 8, orderDate: "2024-01-15", status: "completed", efficiency: 100 },
        { orderCode: "TS-002", productName: "Trần Thị B", quantity: 7.5, orderDate: "2024-01-15", status: "completed", efficiency: 94 }
      ];
      setTimesheetDetails(mockDetails);
    } catch (error) {
      console.error('Error loading timesheet details:', error);
    }
  };

  const loadInventoryData = async () => {
    try {
      // Mock data for inventory
      const mockData: InventoryData = {
        totalProducts: 25,
        lowStockProducts: 3,
        outOfStockProducts: 1,
        inventoryValue: 15.8
      };
      setInventoryData(mockData);
    } catch (error) {
      console.error('Error loading inventory data:', error);
    }
  };

  const loadInventoryDetails = async () => {
    try {
      // Mock data for inventory details
      const mockDetails: InventoryDetail[] = [
        {
          productName: "NPK 20-10-24",
          currentStock: 500,
          minStock: 100,
          maxStock: 1000,
          unitPrice: 15000000,
          totalValue: 7.5,
          status: "Normal"
        },
        {
          productName: "URE 46-0-0",
          currentStock: 50,
          minStock: 100,
          maxStock: 500,
          unitPrice: 12000000,
          totalValue: 0.6,
          status: "Low Stock"
        }
      ];
      setInventoryDetails(mockDetails);
    } catch (error) {
      console.error('Error loading inventory details:', error);
    }
  };

  const handleExportReport = () => {
    try {
      // Tạo dữ liệu CSV
      const csvData = [
        ['Báo cáo sản xuất', 'Tháng này'],
        ['Tổng sản lượng', `${dashboardData?.totalProduction?.value || 0} tấn`],
        ['Tổng tồn kho', `${dashboardData?.totalInventory?.value || 0} tấn`],
        ['Tỷ lệ đạt chuẩn', `${dashboardData?.complianceRate?.value || 0}%`],
        ['Chi phí sản xuất', `${dashboardData?.productionCost?.value || 0} tỷ VND`],
        [''],
        ['Chi tiết sản xuất'],
        ['Mã lệnh', 'Sản phẩm', 'Số lượng', 'Ngày', 'Trạng thái', 'Hiệu suất']
      ];

      // Thêm dữ liệu chi tiết
      productionDetails.forEach(detail => {
        csvData.push([
          detail.orderCode,
          detail.productName,
          detail.quantity.toString(),
          new Date(detail.orderDate).toLocaleDateString('vi-VN'),
          getStatusText(detail.status),
          `${detail.efficiency}%`
        ]);
      });

      // Chuyển đổi thành CSV
      const csvContent = csvData.map(row => row.join(',')).join('\n');
      
      // Tạo file và download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `bao-cao-san-xuat-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Đã xuất báo cáo thành công');
    } catch (error) {
      toast.error('Lỗi khi xuất báo cáo');
    }
  };

  const handlePrintReport = () => {
    try {
      // Tạo nội dung in
      const printContent = `
        <html>
          <head>
            <title>Báo cáo sản xuất</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .metrics { display: flex; justify-content: space-around; margin-bottom: 30px; }
              .metric { text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Báo cáo sản xuất - Tháng này</h1>
              <p>Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}</p>
            </div>
            
            <div class="metrics">
              <div class="metric">
                <h3>Tổng sản lượng</h3>
                <p>${dashboardData?.totalProduction?.value || 0} tấn</p>
              </div>
              <div class="metric">
                <h3>Tổng tồn kho</h3>
                <p>${dashboardData?.totalInventory?.value || 0} tấn</p>
              </div>
              <div class="metric">
                <h3>Tỷ lệ đạt chuẩn</h3>
                <p>${dashboardData?.complianceRate?.value || 0}%</p>
              </div>
              <div class="metric">
                <h3>Chi phí sản xuất</h3>
                <p>${dashboardData?.productionCost?.value || 0} tỷ VND</p>
              </div>
            </div>

            <h3>Chi tiết sản xuất</h3>
            <table>
              <thead>
                <tr>
                  <th>Mã lệnh</th>
                  <th>Sản phẩm</th>
                  <th>Số lượng</th>
                  <th>Ngày</th>
                  <th>Trạng thái</th>
                  <th>Hiệu suất</th>
                </tr>
              </thead>
              <tbody>
                ${productionDetails.map(detail => `
                  <tr>
                    <td>${detail.orderCode}</td>
                    <td>${detail.productName}</td>
                    <td>${detail.quantity}</td>
                    <td>${new Date(detail.orderDate).toLocaleDateString('vi-VN')}</td>
                    <td>${getStatusText(detail.status)}</td>
                    <td>${detail.efficiency}%</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `;

      // Mở cửa sổ in
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
        toast.success('Đã chuẩn bị in báo cáo');
      }
    } catch (error) {
      toast.error('Lỗi khi in báo cáo');
    }
  };

  const handleSendEmail = () => {
    try {
      // Tạo nội dung email
      const emailSubject = `Báo cáo sản xuất - ${new Date().toLocaleDateString('vi-VN')}`;
      const emailBody = `
Báo cáo sản xuất tháng này:

📊 Tổng sản lượng: ${dashboardData?.totalProduction?.value || 0} tấn
📦 Tổng tồn kho: ${dashboardData?.totalInventory?.value || 0} tấn  
✅ Tỷ lệ đạt chuẩn: ${dashboardData?.complianceRate?.value || 0}%
💰 Chi phí sản xuất: ${dashboardData?.productionCost?.value || 0} tỷ VND

Chi tiết sản xuất:
${productionDetails.slice(0, 10).map(detail => 
  `• ${detail.orderCode} - ${detail.productName} - ${detail.quantity} tấn - ${getStatusText(detail.status)}`
).join('\n')}

---
Báo cáo được tạo tự động từ hệ thống quản lý kho.
      `;

      // Mở email client
      const mailtoLink = `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
      window.open(mailtoLink);
      
      toast.success('Đã mở ứng dụng email');
    } catch (error) {
      toast.error('Lỗi khi gửi email');
    }
  };

  const handleRefresh = () => {
    loadDashboardData();
    loadDataForSelectedTab();
    toast.success('Đã làm mới dữ liệu');
  };

  const filteredProductionDetails = productionDetails.filter(detail =>
    detail.orderCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    detail.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'inprogress': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'Hoàn thành';
      case 'inprogress': return 'Đang xử lý';
      case 'pending': return 'Chờ xử lý';
      default: return status;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-full mx-auto">
      {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Báo cáo và thống kê</h1>
          <p className="text-gray-600">Tổng quan hiệu suất sản xuất và quản lý kho</p>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Report Type Tabs */}
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              {[
                { id: 'production', label: 'Sản xuất' },
                { id: 'inventory', label: 'Nhập/Xuất kho' },
                { id: 'revenue', label: 'Doanh thu' },
                { id: 'attendance', label: 'Điểm danh' },
                { id: 'timesheet', label: 'Chấm công' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedReportType(tab.id)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    selectedReportType === tab.id
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
        <div className="flex space-x-2">
              <button
                onClick={handleExportReport}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
              Xuất báo cáo
            </button>
              <button
                onClick={handleRefresh}
                className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <ArrowPathIcon className="h-5 w-5 mr-2" />
            Làm mới
          </button>
              <button
                onClick={handlePrintReport}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
            <PrinterIcon className="h-5 w-5 mr-2" />
            In báo cáo
          </button>
              <button
                onClick={handleSendEmail}
                className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <EnvelopeIcon className="h-5 w-5 mr-2" />
            Gửi email
          </button>
        </div>

            {/* Time Filter */}
            <select
              value={selectedTimeFilter}
              onChange={(e) => setSelectedTimeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="thisMonth">Tháng này</option>
              <option value="lastMonth">Tháng trước</option>
              <option value="thisQuarter">Quý này</option>
              <option value="thisYear">Năm này</option>
            </select>
      </div>
            </div>

        {/* Key Metrics Cards */}
        {dashboardData && selectedReportType === 'production' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Production */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tổng sản lượng</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardData.totalProduction?.value || 0} tấn</p>
                  <div className="flex items-center mt-2">
                    {(dashboardData.totalProduction?.change || 0) >= 0 ? (
                      <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${(dashboardData.totalProduction?.change || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(dashboardData.totalProduction?.change || 0)}% so với kỳ trước
                    </span>
            </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Lệnh hoàn thành: {dashboardData.totalProduction?.completedOrders || 0}, 
                    Lệnh đang xử lý: {dashboardData.totalProduction?.processingOrders || 0}
                  </p>
            </div>
          </div>
        </div>

            {/* Total Inventory */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tổng tồn kho</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardData.totalInventory?.value || 0} tấn</p>
                  <div className="flex items-center mt-2">
                    {(dashboardData.totalInventory?.change || 0) >= 0 ? (
                      <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${(dashboardData.totalInventory?.change || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(dashboardData.totalInventory?.change || 0)}% so với kỳ trước
                    </span>
      </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Sản phẩm sắp hết: {dashboardData.totalInventory?.lowStockProducts || 0}, 
                    Giá trị tồn kho: {dashboardData.totalInventory?.inventoryValue || 0} tỷ VND
                  </p>
                </div>
              </div>
            </div>

            {/* Compliance Rate */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
            <div>
                  <p className="text-sm font-medium text-gray-600">Tỷ lệ đạt chuẩn</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardData.complianceRate?.value || 0}%</p>
                  <div className="flex items-center mt-2">
                    <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">
                      {dashboardData.complianceRate?.change || 0}% so với kỳ trước
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Lô không đạt: {dashboardData.complianceRate?.qualityIssues || 0}, 
                    Vấn đề chất lượng: {dashboardData.complianceRate?.qualityIssues || 0}
              </p>
            </div>
            </div>
          </div>

            {/* Production Cost */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
            <div>
                  <p className="text-sm font-medium text-gray-600">Chi phí sản xuất</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardData.productionCost?.value || 0} tỷ VND</p>
                  <div className="flex items-center mt-2">
                    {(dashboardData.productionCost?.change || 0) >= 0 ? (
                      <ArrowTrendingUpIcon className="h-4 w-4 text-red-500 mr-1" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-4 w-4 text-green-500 mr-1" />
                    )}
                    <span className={`text-sm ${(dashboardData.productionCost?.change || 0) >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {Math.abs(dashboardData.productionCost?.change || 0)}% so với kỳ trước
            </span>
          </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Chi phí nguyên liệu: {dashboardData.productionCost?.materialCost || 0} tỷ VND, 
                    Chi phí/tấn: {dashboardData.productionCost?.costPerTon || 0} triệu VND
              </p>
            </div>
            </div>
          </div>
        </div>
        )}

        {/* Import/Export Summary */}
        {selectedReportType === 'inventory' && importExportData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Import Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
            <div>
                  <p className="text-sm font-medium text-gray-600">Tổng nhập kho</p>
                  <p className="text-2xl font-bold text-gray-900">{importExportData.import?.value || 0} tấn</p>
                  <div className="flex items-center mt-2">
                    {importExportData.import?.change >= 0 ? (
                      <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${importExportData.import?.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(importExportData.import?.change || 0)}% so với kỳ trước
                    </span>
            </div>
            </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                  </svg>
          </div>
              </div>
            </div>

            {/* Export Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tổng xuất kho</p>
                  <p className="text-2xl font-bold text-gray-900">{importExportData.export?.value || 0} tấn</p>
                  <div className="flex items-center mt-2">
                    {importExportData.export?.change >= 0 ? (
                      <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${importExportData.export?.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(importExportData.export?.change || 0)}% so với kỳ trước
            </span>
          </div>
            </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
            </div>
          </div>
        </div>

            {/* Net Stock */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
            <div>
                  <p className="text-sm font-medium text-gray-600">Tồn kho ròng</p>
                  <p className="text-2xl font-bold text-gray-900">{importExportData.netStock || 0} tấn</p>
                  <p className="text-sm text-gray-500 mt-2">Nhập - Xuất</p>
            </div>
                <div className="bg-purple-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
            </div>
          </div>
            </div>
          </div>
        )}

        {/* Revenue Summary */}
        {selectedReportType === 'revenue' && revenueData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Revenue */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Doanh thu</p>
                  <p className="text-2xl font-bold text-gray-900">{revenueData.revenue?.value || 0} tỷ VND</p>
                  <div className="flex items-center mt-2">
                    {revenueData.revenue?.change >= 0 ? (
                      <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${revenueData.revenue?.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(revenueData.revenue?.change || 0)}% so với kỳ trước
            </span>
          </div>
            </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
            </div>
          </div>
        </div>

            {/* Orders */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
            <div>
                  <p className="text-sm font-medium text-gray-600">Đơn hàng</p>
                  <p className="text-2xl font-bold text-gray-900">{revenueData.orders?.thisMonth || 0}</p>
                  <p className="text-sm text-gray-500 mt-2">Tháng này</p>
            </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
            </div>
          </div>
          </div>

            {/* Growth */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tăng trưởng</p>
                  <p className="text-2xl font-bold text-gray-900">{revenueData.orders?.change || 0}%</p>
                  <p className="text-sm text-gray-500 mt-2">So với tháng trước</p>
            </div>
                <div className="bg-yellow-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
            </div>
          </div>
        </div>
      </div>
        )}

        {/* Attendance Summary */}
        {selectedReportType === 'attendance' && attendanceData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Employees */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tổng nhân viên</p>
                  <p className="text-2xl font-bold text-gray-900">{attendanceData.totalEmployees || 0}</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Present Today */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Có mặt hôm nay</p>
                  <p className="text-2xl font-bold text-green-600">{attendanceData.presentToday || 0}</p>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Absent Today */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Vắng mặt hôm nay</p>
                  <p className="text-2xl font-bold text-red-600">{attendanceData.absentToday || 0}</p>
                </div>
                <div className="bg-red-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Attendance Rate */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tỷ lệ có mặt</p>
                  <p className="text-2xl font-bold text-blue-600">{attendanceData.attendanceRate || 0}%</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Timesheet Summary */}
        {selectedReportType === 'timesheet' && timesheetData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Hours */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tổng giờ làm</p>
                  <p className="text-2xl font-bold text-gray-900">{timesheetData.totalHours || 0}h</p>
                  <p className="text-sm text-gray-500 mt-2">Tháng này</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Overtime Hours */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Giờ làm thêm</p>
                  <p className="text-2xl font-bold text-orange-600">{timesheetData.totalOvertime || 0}h</p>
                  <p className="text-sm text-gray-500 mt-2">Tháng này</p>
                </div>
                <div className="bg-orange-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Average Hours Per Day */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Trung bình/ngày</p>
                  <p className="text-2xl font-bold text-green-600">{timesheetData.averageHoursPerDay || 0}h</p>
                  <p className="text-sm text-gray-500 mt-2">Giờ làm việc</p>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Working Days */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ngày làm việc</p>
                  <p className="text-2xl font-bold text-purple-600">{timesheetData.workingDays || 0}</p>
                  <p className="text-sm text-gray-500 mt-2">Trong tháng</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-full">
                  <svg className="h-6 w-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Production Summary */}
        {dashboardData && selectedReportType === 'production' && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Báo cáo sản xuất - Tháng này</h3>
            <p className="text-gray-600">
              Sản lượng tháng này đạt {dashboardData?.totalProduction?.value || 0} tấn, 
              tăng {dashboardData?.totalProduction?.change || 0}% so với tháng trước. 
              Hiệu suất sản xuất đạt {dashboardData?.complianceRate?.value || 0}%.
            </p>
          </div>
        )}

        {/* Weekly Production Chart */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {selectedReportType === 'production' && 'Biểu đồ sản xuất theo tuần'}
            {selectedReportType === 'inventory' && 'Biểu đồ nhập/xuất kho theo tuần'}
            {selectedReportType === 'revenue' && 'Biểu đồ doanh thu theo tuần'}
            {selectedReportType === 'attendance' && 'Biểu đồ điểm danh theo tuần'}
            {selectedReportType === 'timesheet' && 'Biểu đồ chấm công theo tuần'}
          </h3>
            <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
              <BarChart data={
                selectedReportType === 'production' ? (weeklyData.length > 0 ? weeklyData : [{ week: "Tuần 1", npk: 0, ure: 0, dap: 0 }]) :
                selectedReportType === 'inventory' ? (importExportWeeklyData.length > 0 ? importExportWeeklyData : [{ week: "Tuần 1", import: 0, export: 0 }]) :
                selectedReportType === 'revenue' ? (revenueWeeklyData.length > 0 ? revenueWeeklyData : [{ week: "Tuần 1", revenue: 0, orders: 0 }]) :
                selectedReportType === 'attendance' ? (attendanceWeeklyData.length > 0 ? attendanceWeeklyData : [{ week: "Tuần 1", present: 0, absent: 0, late: 0 }]) :
                selectedReportType === 'timesheet' ? (timesheetWeeklyData.length > 0 ? timesheetWeeklyData : [{ week: "Tuần 1", totalHours: 0, overtimeHours: 0 }]) :
                (weeklyData.length > 0 ? weeklyData : [{ week: "Tuần 1", npk: 0, ure: 0, dap: 0 }])
              }>
                      <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                {selectedReportType === 'production' && (
                  <>
                    <Bar dataKey="npk" fill="#8B5CF6" name="NPK" />
                    <Bar dataKey="ure" fill="#10B981" name="URE" />
                    <Bar dataKey="dap" fill="#F59E0B" name="DAP" />
                  </>
                )}
                {selectedReportType === 'inventory' && (
                  <>
                    <Bar dataKey="import" fill="#3B82F6" name="Nhập kho" />
                    <Bar dataKey="export" fill="#EF4444" name="Xuất kho" />
                  </>
                )}
                {selectedReportType === 'revenue' && (
                  <>
                    <Bar dataKey="revenue" fill="#10B981" name="Doanh thu (tỷ VND)" />
                    <Bar dataKey="orders" fill="#8B5CF6" name="Số đơn hàng" />
                  </>
                )}
                {selectedReportType === 'attendance' && (
                  <>
                    <Bar dataKey="present" fill="#10B981" name="Có mặt" />
                    <Bar dataKey="absent" fill="#EF4444" name="Vắng mặt" />
                    <Bar dataKey="late" fill="#F59E0B" name="Đi muộn" />
                  </>
                )}
                {selectedReportType === 'timesheet' && (
                  <>
                    <Bar dataKey="totalHours" fill="#3B82F6" name="Giờ làm việc" />
                    <Bar dataKey="overtimeHours" fill="#F59E0B" name="Giờ làm thêm" />
                  </>
                )}
                    </BarChart>
                  </ResponsiveContainer>
            </div>
          </div>

        {/* Production Details Table */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {selectedReportType === 'production' && 'Chi tiết sản xuất'}
              {selectedReportType === 'inventory' && 'Chi tiết nhập/xuất kho'}
              {selectedReportType === 'revenue' && 'Chi tiết doanh thu'}
              {selectedReportType === 'attendance' && 'Chi tiết điểm danh'}
              {selectedReportType === 'timesheet' && 'Chi tiết chấm công'}
            </h3>
            <div className="flex items-center space-x-4">
              <input
                type="text"
                placeholder="Tìm kiếm..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              </div>
            </div>
          
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    MÃ LỆNH
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SẢN PHẨM
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SỐ LƯỢNG
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NGÀY
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    TRẠNG THÁI
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    HIỆU SUẤT
                        </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {(selectedReportType === 'production' ? filteredProductionDetails :
                  selectedReportType === 'inventory' ? importExportDetails :
                  selectedReportType === 'revenue' ? revenueDetails :
                  selectedReportType === 'attendance' ? attendanceDetails :
                  selectedReportType === 'timesheet' ? timesheetDetails :
                  filteredProductionDetails).map((detail, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {detail.orderCode}
                        </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {detail.productName}
                        </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {detail.quantity} tấn
                        </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(detail.orderDate).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(detail.status)}`}>
                        {getStatusText(detail.status)}
                          </span>
                        </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {detail.efficiency}%
                        </td>
                  </tr>
                ))}
                </tbody>
              </table>
            </div>
          </div>
      </div>
    </div>
  );
};

export default Reports;