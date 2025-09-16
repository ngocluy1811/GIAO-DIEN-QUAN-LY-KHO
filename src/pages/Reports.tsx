import React, { useEffect, useState } from 'react';
import { BarChart3Icon, LineChartIcon, PieChartIcon, CalendarIcon, DownloadIcon, FilterIcon, RefreshCwIcon, PrinterIcon, MailIcon, SearchIcon, ChevronDownIcon, ArrowUpIcon, ArrowDownIcon, CheckIcon, XIcon, AlertTriangleIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
const Reports: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [reportType, setReportType] = useState('production');
  const [timeRange, setTimeRange] = useState('month');
  const [reportData, setReportData] = useState<any>(null);
  const [productionStats, setProductionStats] = useState<any>(null);
  const [inventoryStats, setInventoryStats] = useState<any>(null);
  const [qualityStats, setQualityStats] = useState<any>(null);
  const [costStats, setCostStats] = useState<any>(null);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  // Mock API call to fetch report data
  const fetchReportData = async (type: string, range: string) => {
    setIsLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    // Generate mock data based on report type and time range
    let data;
    switch (type) {
      case 'production':
        data = generateProductionData(range);
        break;
      case 'inventory':
        data = generateInventoryData(range);
        break;
      case 'quality':
        data = generateQualityData(range);
        break;
      case 'cost':
        data = generateCostData(range);
        break;
      default:
        data = generateProductionData(range);
    }
    setReportData(data);
    setIsLoading(false);
  };
  // Mock API call to fetch summary statistics
  const fetchStatistics = async () => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    // Generate mock statistics
    setProductionStats({
      totalProduction: '1,250 tấn',
      completedOrders: 32,
      pendingOrders: 8,
      productionEfficiency: '92%',
      trend: 'up',
      percentChange: '8.5%'
    });
    setInventoryStats({
      totalStock: '835 tấn',
      lowStockItems: 3,
      overStockItems: 2,
      inventoryValue: '12.5 tỷ VND',
      trend: 'down',
      percentChange: '3.2%'
    });
    setQualityStats({
      passRate: '96.8%',
      failedBatches: 2,
      qualityIssues: 5,
      returnRate: '0.5%',
      trend: 'up',
      percentChange: '1.2%'
    });
    setCostStats({
      productionCost: '8.2 tỷ VND',
      materialCost: '6.5 tỷ VND',
      laborCost: '1.2 tỷ VND',
      costPerTon: '6.5 triệu VND',
      trend: 'down',
      percentChange: '2.1%'
    });
  };
  // Generate mock production data
  const generateProductionData = (range: string) => {
    let data;
    if (range === 'week') {
      data = {
        chartData: [{
          name: 'T2',
          NPK: 42,
          Ure: 28,
          DAP: 15
        }, {
          name: 'T3',
          NPK: 38,
          Ure: 32,
          DAP: 18
        }, {
          name: 'T4',
          NPK: 45,
          Ure: 25,
          DAP: 20
        }, {
          name: 'T5',
          NPK: 40,
          Ure: 30,
          DAP: 22
        }, {
          name: 'T6',
          NPK: 50,
          Ure: 35,
          DAP: 18
        }, {
          name: 'T7',
          NPK: 35,
          Ure: 25,
          DAP: 15
        }, {
          name: 'CN',
          NPK: 30,
          Ure: 20,
          DAP: 10
        }],
        tableData: [{
          id: 'LSX-2023-0045',
          product: 'NPK 16-16-8',
          quantity: '42 tấn',
          date: '10/05/2023',
          status: 'completed',
          efficiency: '98%'
        }, {
          id: 'LSX-2023-0046',
          product: 'NPK 20-20-15',
          quantity: '38 tấn',
          date: '11/05/2023',
          status: 'completed',
          efficiency: '95%'
        }, {
          id: 'LSX-2023-0047',
          product: 'Ure',
          quantity: '32 tấn',
          date: '11/05/2023',
          status: 'completed',
          efficiency: '97%'
        }, {
          id: 'LSX-2023-0048',
          product: 'DAP',
          quantity: '18 tấn',
          date: '12/05/2023',
          status: 'completed',
          efficiency: '94%'
        }, {
          id: 'LSX-2023-0049',
          product: 'NPK 16-16-8',
          quantity: '45 tấn',
          date: '13/05/2023',
          status: 'completed',
          efficiency: '96%'
        }, {
          id: 'LSX-2023-0050',
          product: 'Ure Coating',
          quantity: '25 tấn',
          date: '14/05/2023',
          status: 'running',
          efficiency: '92%'
        }],
        summaryText: 'Sản lượng tuần này đạt 280 tấn, tăng 8.5% so với tuần trước. Hiệu suất sản xuất đạt 95.3%.'
      };
    } else if (range === 'month') {
      data = {
        chartData: [{
          name: 'Tuần 1',
          NPK: 280,
          Ure: 180,
          DAP: 120
        }, {
          name: 'Tuần 2',
          NPK: 300,
          Ure: 200,
          DAP: 130
        }, {
          name: 'Tuần 3',
          NPK: 320,
          Ure: 190,
          DAP: 140
        }, {
          name: 'Tuần 4',
          NPK: 350,
          Ure: 210,
          DAP: 150
        }],
        tableData: [{
          id: 'LSX-2023-0045',
          product: 'NPK 16-16-8',
          quantity: '280 tấn',
          date: 'Tuần 1',
          status: 'completed',
          efficiency: '97%'
        }, {
          id: 'LSX-2023-0046',
          product: 'NPK 20-20-15',
          quantity: '300 tấn',
          date: 'Tuần 2',
          status: 'completed',
          efficiency: '96%'
        }, {
          id: 'LSX-2023-0047',
          product: 'Ure',
          quantity: '200 tấn',
          date: 'Tuần 2',
          status: 'completed',
          efficiency: '98%'
        }, {
          id: 'LSX-2023-0048',
          product: 'DAP',
          quantity: '130 tấn',
          date: 'Tuần 2',
          status: 'completed',
          efficiency: '95%'
        }, {
          id: 'LSX-2023-0049',
          product: 'NPK 16-16-8',
          quantity: '320 tấn',
          date: 'Tuần 3',
          status: 'completed',
          efficiency: '96%'
        }, {
          id: 'LSX-2023-0050',
          product: 'Ure Coating',
          quantity: '150 tấn',
          date: 'Tuần 4',
          status: 'running',
          efficiency: '93%'
        }],
        summaryText: 'Sản lượng tháng này đạt 1,250 tấn, tăng 5.2% so với tháng trước. Hiệu suất sản xuất đạt 96.2%.'
      };
    } else {
      data = {
        chartData: [{
          name: 'T1',
          NPK: 980,
          Ure: 720,
          DAP: 450
        }, {
          name: 'T2',
          NPK: 1050,
          Ure: 750,
          DAP: 480
        }, {
          name: 'T3',
          NPK: 1100,
          Ure: 780,
          DAP: 500
        }, {
          name: 'T4',
          NPK: 1200,
          Ure: 800,
          DAP: 520
        }, {
          name: 'T5',
          NPK: 1250,
          Ure: 820,
          DAP: 550
        }],
        tableData: [{
          id: 'T1-2023',
          product: 'NPK 16-16-8',
          quantity: '980 tấn',
          date: 'T1/2023',
          status: 'completed',
          efficiency: '94%'
        }, {
          id: 'T2-2023',
          product: 'NPK 20-20-15',
          quantity: '1050 tấn',
          date: 'T2/2023',
          status: 'completed',
          efficiency: '95%'
        }, {
          id: 'T3-2023',
          product: 'Ure',
          quantity: '780 tấn',
          date: 'T3/2023',
          status: 'completed',
          efficiency: '96%'
        }, {
          id: 'T4-2023',
          product: 'DAP',
          quantity: '520 tấn',
          date: 'T4/2023',
          status: 'completed',
          efficiency: '93%'
        }, {
          id: 'T5-2023',
          product: 'NPK 16-16-8',
          quantity: '1250 tấn',
          date: 'T5/2023',
          status: 'running',
          efficiency: '92%'
        }],
        summaryText: 'Sản lượng năm nay đạt 5,580 tấn tính đến thời điểm hiện tại, tăng 12.5% so với cùng kỳ năm trước. Hiệu suất sản xuất trung bình đạt 94%.'
      };
    }
    return data;
  };
  // Generate mock inventory data
  const generateInventoryData = (range: string) => {
    // Similar structure to production data but with inventory metrics
    const data = {
      chartData: [{
        name: 'NPK 16-16-8',
        stock: 320,
        capacity: 500
      }, {
        name: 'NPK 20-20-15',
        stock: 280,
        capacity: 500
      }, {
        name: 'Ure',
        stock: 150,
        capacity: 300
      }, {
        name: 'DAP',
        stock: 85,
        capacity: 200
      }, {
        name: 'Kali',
        stock: 45,
        capacity: 100
      }, {
        name: 'Lân',
        stock: 55,
        capacity: 100
      }],
      pieData: [{
        name: 'NPK 16-16-8',
        value: 320
      }, {
        name: 'NPK 20-20-15',
        value: 280
      }, {
        name: 'Ure',
        value: 150
      }, {
        name: 'DAP',
        value: 85
      }, {
        name: 'Kali',
        value: 45
      }, {
        name: 'Lân',
        value: 55
      }],
      tableData: [{
        id: 'NPK-16-16-8',
        product: 'NPK 16-16-8',
        quantity: '320 tấn',
        location: 'Kho A',
        status: 'sufficient',
        lastUpdated: '10/05/2023'
      }, {
        id: 'NPK-20-20-15',
        product: 'NPK 20-20-15',
        quantity: '280 tấn',
        location: 'Kho A',
        status: 'sufficient',
        lastUpdated: '10/05/2023'
      }, {
        id: 'URE-46',
        product: 'Ure',
        quantity: '150 tấn',
        location: 'Kho B',
        status: 'sufficient',
        lastUpdated: '10/05/2023'
      }, {
        id: 'DAP-18-46',
        product: 'DAP',
        quantity: '85 tấn',
        location: 'Kho B',
        status: 'warning',
        lastUpdated: '09/05/2023'
      }, {
        id: 'KALI-60',
        product: 'Kali',
        quantity: '45 tấn',
        location: 'Kho C',
        status: 'low',
        lastUpdated: '09/05/2023'
      }, {
        id: 'LAN-16',
        product: 'Lân',
        quantity: '55 tấn',
        location: 'Kho C',
        status: 'warning',
        lastUpdated: '08/05/2023'
      }],
      summaryText: 'Tổng tồn kho hiện tại: 935 tấn. Có 3 sản phẩm cần nhập thêm. Giá trị tồn kho ước tính: 12.5 tỷ VND.'
    };
    return data;
  };
  // Generate mock quality data
  const generateQualityData = (range: string) => {
    // Quality metrics
    const data = {
      chartData: [{
        name: 'NPK 16-16-8',
        pass: 98.2,
        fail: 1.8
      }, {
        name: 'NPK 20-20-15',
        pass: 97.5,
        fail: 2.5
      }, {
        name: 'Ure',
        pass: 99.1,
        fail: 0.9
      }, {
        name: 'DAP',
        pass: 96.8,
        fail: 3.2
      }, {
        name: 'Kali',
        pass: 98.5,
        fail: 1.5
      }, {
        name: 'Lân',
        pass: 97.2,
        fail: 2.8
      }],
      lineData: [{
        date: 'T1',
        passRate: 95.2
      }, {
        date: 'T2',
        passRate: 96.5
      }, {
        date: 'T3',
        passRate: 97.1
      }, {
        date: 'T4',
        passRate: 96.8
      }, {
        date: 'T5',
        passRate: 98.2
      }],
      tableData: [{
        id: 'QC-2023-0112',
        product: 'NPK 16-16-8',
        batchId: 'LSX-2023-0045',
        date: '10/05/2023',
        result: 'pass',
        inspector: 'Nguyễn Văn A'
      }, {
        id: 'QC-2023-0113',
        product: 'NPK 20-20-15',
        batchId: 'LSX-2023-0046',
        date: '11/05/2023',
        result: 'pass',
        inspector: 'Trần Thị B'
      }, {
        id: 'QC-2023-0114',
        product: 'Ure',
        batchId: 'LSX-2023-0047',
        date: '11/05/2023',
        result: 'pass',
        inspector: 'Nguyễn Văn A'
      }, {
        id: 'QC-2023-0115',
        product: 'DAP',
        batchId: 'LSX-2023-0048',
        date: '12/05/2023',
        result: 'fail',
        inspector: 'Lê Văn C'
      }, {
        id: 'QC-2023-0116',
        product: 'NPK 16-16-8',
        batchId: 'LSX-2023-0049',
        date: '13/05/2023',
        result: 'pass',
        inspector: 'Nguyễn Văn A'
      }, {
        id: 'QC-2023-0117',
        product: 'Ure Coating',
        batchId: 'LSX-2023-0050',
        date: '14/05/2023',
        result: 'pass',
        inspector: 'Trần Thị B'
      }],
      summaryText: 'Tỷ lệ đạt chuẩn chất lượng: 96.8%. Số lô không đạt: 2 lô. Các vấn đề chính: độ ẩm cao (1), hàm lượng N thấp (1).'
    };
    return data;
  };
  // Generate mock cost data
  const generateCostData = (range: string) => {
    // Cost metrics
    const data = {
      chartData: [{
        name: 'Nguyên liệu',
        value: 6500
      }, {
        name: 'Nhân công',
        value: 1200
      }, {
        name: 'Vận hành',
        value: 800
      }, {
        name: 'Đóng gói',
        value: 450
      }, {
        name: 'Khác',
        value: 250
      }],
      lineData: [{
        date: 'T1',
        cost: 8200
      }, {
        date: 'T2',
        cost: 8400
      }, {
        date: 'T3',
        cost: 8100
      }, {
        date: 'T4',
        cost: 8300
      }, {
        date: 'T5',
        cost: 8200
      }],
      tableData: [{
        id: 'NPK-16-16-8',
        product: 'NPK 16-16-8',
        rawMaterial: '5.2 triệu/tấn',
        labor: '0.8 triệu/tấn',
        packaging: '0.4 triệu/tấn',
        total: '6.4 triệu/tấn'
      }, {
        id: 'NPK-20-20-15',
        product: 'NPK 20-20-15',
        rawMaterial: '5.5 triệu/tấn',
        labor: '0.8 triệu/tấn',
        packaging: '0.4 triệu/tấn',
        total: '6.7 triệu/tấn'
      }, {
        id: 'URE-46',
        product: 'Ure',
        rawMaterial: '5.8 triệu/tấn',
        labor: '0.7 triệu/tấn',
        packaging: '0.3 triệu/tấn',
        total: '6.8 triệu/tấn'
      }, {
        id: 'DAP-18-46',
        product: 'DAP',
        rawMaterial: '6.0 triệu/tấn',
        labor: '0.7 triệu/tấn',
        packaging: '0.3 triệu/tấn',
        total: '7.0 triệu/tấn'
      }, {
        id: 'KALI-60',
        product: 'Kali',
        rawMaterial: '5.5 triệu/tấn',
        labor: '0.6 triệu/tấn',
        packaging: '0.3 triệu/tấn',
        total: '6.4 triệu/tấn'
      }, {
        id: 'LAN-16',
        product: 'Lân',
        rawMaterial: '4.8 triệu/tấn',
        labor: '0.6 triệu/tấn',
        packaging: '0.3 triệu/tấn',
        total: '5.7 triệu/tấn'
      }],
      summaryText: 'Chi phí sản xuất trung bình: 6.5 triệu VND/tấn. Tổng chi phí sản xuất: 8.2 tỷ VND. Chi phí nguyên liệu chiếm 79% tổng chi phí.'
    };
    return data;
  };
  // Handle report type change
  const handleReportTypeChange = (type: string) => {
    setReportType(type);
    fetchReportData(type, timeRange);
  };
  // Handle time range change
  const handleTimeRangeChange = (range: string) => {
    setTimeRange(range);
    fetchReportData(reportType, range);
  };
  // Handle export report
  const handleExportReport = (format: string) => {
    setGeneratingReport(true);
    // Simulate export process
    setTimeout(() => {
      setGeneratingReport(false);
      setShowExportOptions(false);
      alert(`Báo cáo đã được xuất ra định dạng ${format.toUpperCase()}`);
    }, 1500);
  };
  // Handle refresh data
  const handleRefreshData = () => {
    fetchReportData(reportType, timeRange);
    fetchStatistics();
  };
  // Initialize data on component mount
  useEffect(() => {
    fetchReportData(reportType, timeRange);
    fetchStatistics();
  }, []);
  // Get status color for inventory
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sufficient':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  // Get status text for inventory
  const getStatusText = (status: string) => {
    switch (status) {
      case 'sufficient':
        return 'Đủ dùng';
      case 'warning':
        return 'Sắp hết';
      case 'low':
        return 'Cần nhập thêm';
      default:
        return 'Không xác định';
    }
  };
  // Get result color for quality
  const getResultColor = (result: string) => {
    switch (result) {
      case 'pass':
        return 'bg-green-100 text-green-800';
      case 'fail':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  // Get result text for quality
  const getResultText = (result: string) => {
    switch (result) {
      case 'pass':
        return 'Đạt';
      case 'fail':
        return 'Không đạt';
      default:
        return 'Chưa kiểm tra';
    }
  };
  // Colors for pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
  return <div className="container mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Báo cáo và thống kê</h1>
        <div className="flex space-x-2">
          <div className="relative">
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={() => setShowExportOptions(!showExportOptions)}>
              <DownloadIcon className="h-5 w-5 mr-2" />
              Xuất báo cáo
              <ChevronDownIcon className="h-4 w-4 ml-2" />
            </button>
            {showExportOptions && <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10">
                <div className="py-1">
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={() => handleExportReport('pdf')} disabled={generatingReport}>
                    {generatingReport ? <RefreshCwIcon className="h-4 w-4 mr-2 animate-spin" /> : <DownloadIcon className="h-4 w-4 mr-2" />}
                    Xuất PDF
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={() => handleExportReport('excel')} disabled={generatingReport}>
                    {generatingReport ? <RefreshCwIcon className="h-4 w-4 mr-2 animate-spin" /> : <DownloadIcon className="h-4 w-4 mr-2" />}
                    Xuất Excel
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={() => handleExportReport('csv')} disabled={generatingReport}>
                    {generatingReport ? <RefreshCwIcon className="h-4 w-4 mr-2 animate-spin" /> : <DownloadIcon className="h-4 w-4 mr-2" />}
                    Xuất CSV
                  </button>
                </div>
              </div>}
          </div>
          <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700" onClick={handleRefreshData}>
            <RefreshCwIcon className="h-5 w-5 mr-2" />
            Làm mới
          </button>
          <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700">
            <PrinterIcon className="h-5 w-5 mr-2" />
            In báo cáo
          </button>
          <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700">
            <MailIcon className="h-5 w-5 mr-2" />
            Gửi email
          </button>
        </div>
      </div>
      {/* Report Type Selector */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center">
              <FilterIcon className="h-5 w-5 text-gray-400 mr-2" />
              <span className="text-gray-700 font-medium">Loại báo cáo:</span>
            </div>
            <div className="flex border border-gray-300 rounded-md overflow-hidden">
              <button className={`px-4 py-2 flex items-center ${reportType === 'production' ? 'bg-indigo-100 text-indigo-700 font-medium' : 'bg-white text-gray-700'}`} onClick={() => handleReportTypeChange('production')}>
                <BarChart3Icon className="h-4 w-4 mr-2" />
                Sản xuất
              </button>
              <button className={`px-4 py-2 flex items-center ${reportType === 'inventory' ? 'bg-indigo-100 text-indigo-700 font-medium' : 'bg-white text-gray-700'}`} onClick={() => handleReportTypeChange('inventory')}>
                <PieChartIcon className="h-4 w-4 mr-2" />
                Tồn kho
              </button>
              <button className={`px-4 py-2 flex items-center ${reportType === 'quality' ? 'bg-indigo-100 text-indigo-700 font-medium' : 'bg-white text-gray-700'}`} onClick={() => handleReportTypeChange('quality')}>
                <CheckIcon className="h-4 w-4 mr-2" />
                Chất lượng
              </button>
              <button className={`px-4 py-2 flex items-center ${reportType === 'cost' ? 'bg-indigo-100 text-indigo-700 font-medium' : 'bg-white text-gray-700'}`} onClick={() => handleReportTypeChange('cost')}>
                <LineChartIcon className="h-4 w-4 mr-2" />
                Chi phí
              </button>
            </div>
            <div className="ml-auto flex items-center">
              <CalendarIcon className="h-5 w-5 text-gray-400 mr-2" />
              <span className="text-gray-700 font-medium">Thời gian:</span>
              <select className="ml-2 border border-gray-300 rounded-md px-3 py-1.5" value={timeRange} onChange={e => handleTimeRangeChange(e.target.value)}>
                <option value="week">Tuần này</option>
                <option value="month">Tháng này</option>
                <option value="year">Năm nay</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {/* Production Stats */}
        <div className={`bg-white p-4 rounded-lg shadow ${reportType === 'production' ? 'ring-2 ring-indigo-500' : ''}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500">Tổng sản lượng</p>
              <p className="text-2xl font-semibold">
                {productionStats?.totalProduction || '...'}
              </p>
            </div>
            <div className="p-2 bg-indigo-100 rounded-full">
              <BarChart3Icon className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            {productionStats?.trend === 'up' ? <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" /> : <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />}
            <span className={`text-sm ${productionStats?.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
              {productionStats?.percentChange || '0%'}
            </span>
            <span className="text-sm text-gray-500 ml-1">so với kỳ trước</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="text-gray-500">Lệnh hoàn thành:</div>
            <div className="text-right font-medium">
              {productionStats?.completedOrders || '0'}
            </div>
            <div className="text-gray-500">Lệnh đang xử lý:</div>
            <div className="text-right font-medium">
              {productionStats?.pendingOrders || '0'}
            </div>
          </div>
        </div>
        {/* Inventory Stats */}
        <div className={`bg-white p-4 rounded-lg shadow ${reportType === 'inventory' ? 'ring-2 ring-indigo-500' : ''}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500">Tổng tồn kho</p>
              <p className="text-2xl font-semibold">
                {inventoryStats?.totalStock || '...'}
              </p>
            </div>
            <div className="p-2 bg-blue-100 rounded-full">
              <PieChartIcon className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            {inventoryStats?.trend === 'up' ? <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" /> : <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />}
            <span className={`text-sm ${inventoryStats?.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
              {inventoryStats?.percentChange || '0%'}
            </span>
            <span className="text-sm text-gray-500 ml-1">so với kỳ trước</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="text-gray-500">Sản phẩm sắp hết:</div>
            <div className="text-right font-medium">
              {inventoryStats?.lowStockItems || '0'}
            </div>
            <div className="text-gray-500">Giá trị tồn kho:</div>
            <div className="text-right font-medium">
              {inventoryStats?.inventoryValue || '0'}
            </div>
          </div>
        </div>
        {/* Quality Stats */}
        <div className={`bg-white p-4 rounded-lg shadow ${reportType === 'quality' ? 'ring-2 ring-indigo-500' : ''}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500">Tỷ lệ đạt chuẩn</p>
              <p className="text-2xl font-semibold">
                {qualityStats?.passRate || '...'}
              </p>
            </div>
            <div className="p-2 bg-green-100 rounded-full">
              <CheckIcon className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            {qualityStats?.trend === 'up' ? <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" /> : <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />}
            <span className={`text-sm ${qualityStats?.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
              {qualityStats?.percentChange || '0%'}
            </span>
            <span className="text-sm text-gray-500 ml-1">so với kỳ trước</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="text-gray-500">Lô không đạt:</div>
            <div className="text-right font-medium">
              {qualityStats?.failedBatches || '0'}
            </div>
            <div className="text-gray-500">Vấn đề chất lượng:</div>
            <div className="text-right font-medium">
              {qualityStats?.qualityIssues || '0'}
            </div>
          </div>
        </div>
        {/* Cost Stats */}
        <div className={`bg-white p-4 rounded-lg shadow ${reportType === 'cost' ? 'ring-2 ring-indigo-500' : ''}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500">Chi phí sản xuất</p>
              <p className="text-2xl font-semibold">
                {costStats?.productionCost || '...'}
              </p>
            </div>
            <div className="p-2 bg-amber-100 rounded-full">
              <LineChartIcon className="h-6 w-6 text-amber-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center">
            {costStats?.trend === 'down' ? <ArrowDownIcon className="h-4 w-4 text-green-500 mr-1" /> : <ArrowUpIcon className="h-4 w-4 text-red-500 mr-1" />}
            <span className={`text-sm ${costStats?.trend === 'down' ? 'text-green-500' : 'text-red-500'}`}>
              {costStats?.percentChange || '0%'}
            </span>
            <span className="text-sm text-gray-500 ml-1">so với kỳ trước</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="text-gray-500">Chi phí nguyên liệu:</div>
            <div className="text-right font-medium">
              {costStats?.materialCost || '0'}
            </div>
            <div className="text-gray-500">Chi phí/tấn:</div>
            <div className="text-right font-medium">
              {costStats?.costPerTon || '0'}
            </div>
          </div>
        </div>
      </div>
      {/* Report Content */}
      {isLoading ? <div className="bg-white rounded-lg shadow p-12 text-center">
          <RefreshCwIcon className="h-12 w-12 text-indigo-500 animate-spin mx-auto mb-4" />
          <p className="text-lg text-gray-600">Đang tải dữ liệu báo cáo...</p>
        </div> : <div className="bg-white rounded-lg shadow mb-6">
          {/* Report Header */}
          <div className="p-6 border-b">
            <h2 className="text-lg font-medium">
              {reportType === 'production' && 'Báo cáo sản xuất'}
              {reportType === 'inventory' && 'Báo cáo tồn kho'}
              {reportType === 'quality' && 'Báo cáo chất lượng'}
              {reportType === 'cost' && 'Báo cáo chi phí'}
              {' - '}
              {timeRange === 'week' && 'Tuần này'}
              {timeRange === 'month' && 'Tháng này'}
              {timeRange === 'year' && 'Năm nay'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {reportData?.summaryText}
            </p>
          </div>
          {/* Chart Section */}
          <div className="p-6 border-b">
            <h3 className="text-md font-medium mb-4">Biểu đồ thống kê</h3>
            <div className="h-80">
              {reportType === 'production' && <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData?.chartData} margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5
            }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="NPK" fill="#8884d8" name="NPK" />
                    <Bar dataKey="Ure" fill="#82ca9d" name="Ure" />
                    <Bar dataKey="DAP" fill="#ffc658" name="DAP" />
                  </BarChart>
                </ResponsiveContainer>}
              {reportType === 'inventory' && <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData?.chartData} margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5
              }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="stock" fill="#82ca9d" name="Tồn kho" />
                      <Bar dataKey="capacity" fill="#8884d8" name="Công suất" />
                    </BarChart>
                  </ResponsiveContainer>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={reportData?.pieData} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="#8884d8" dataKey="value" label={({
                  name,
                  percent
                }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {reportData?.pieData.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>}
              {reportType === 'quality' && <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData?.chartData} margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5
              }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="pass" fill="#82ca9d" name="Đạt chuẩn (%)" />
                      <Bar dataKey="fail" fill="#ff8042" name="Không đạt (%)" />
                    </BarChart>
                  </ResponsiveContainer>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={reportData?.lineData} margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5
              }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[90, 100]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="passRate" stroke="#8884d8" name="Tỷ lệ đạt chuẩn (%)" activeDot={{
                  r: 8
                }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>}
              {reportType === 'cost' && <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={reportData?.chartData} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="#8884d8" dataKey="value" label={({
                  name,
                  percent
                }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {reportData?.chartData.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={reportData?.lineData} margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5
              }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="cost" stroke="#8884d8" name="Chi phí sản xuất (triệu VND)" activeDot={{
                  r: 8
                }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>}
            </div>
          </div>
          {/* Table Section */}
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-md font-medium">Dữ liệu chi tiết</h3>
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -mt-2 h-4 w-4 text-gray-400" />
                <input type="text" placeholder="Tìm kiếm..." className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {reportType === 'production' && <>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mã lệnh
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sản phẩm
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Số lượng
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ngày
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Trạng thái
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Hiệu suất
                        </th>
                      </>}
                    {reportType === 'inventory' && <>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mã SP
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sản phẩm
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Số lượng
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Vị trí
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Trạng thái
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Cập nhật
                        </th>
                      </>}
                    {reportType === 'quality' && <>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mã QC
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sản phẩm
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mã lô
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ngày
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Kết quả
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          KTV
                        </th>
                      </>}
                    {reportType === 'cost' && <>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mã SP
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sản phẩm
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Nguyên liệu
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Nhân công
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Đóng gói
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tổng chi phí
                        </th>
                      </>}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reportType === 'production' && reportData?.tableData.map((item: any) => <tr key={item.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.product}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${item.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {item.status === 'completed' ? 'Hoàn thành' : 'Đang chạy'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.efficiency}
                        </td>
                      </tr>)}
                  {reportType === 'inventory' && reportData?.tableData.map((item: any) => <tr key={item.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.product}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(item.status)}`}>
                            {getStatusText(item.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.lastUpdated}
                        </td>
                      </tr>)}
                  {reportType === 'quality' && reportData?.tableData.map((item: any) => <tr key={item.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.product}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.batchId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getResultColor(item.result)}`}>
                            {getResultText(item.result)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.inspector}
                        </td>
                      </tr>)}
                  {reportType === 'cost' && reportData?.tableData.map((item: any) => <tr key={item.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.product}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.rawMaterial}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.labor}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.packaging}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.total}
                        </td>
                      </tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </div>}
    </div>;
};
export default Reports;