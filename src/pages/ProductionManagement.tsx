import React, { useEffect, useState } from 'react';
import { PlayIcon, PauseIcon, SettingsIcon, PlusIcon, RotateCwIcon, RotateCcwIcon, ClipboardListIcon, ListIcon, FileTextIcon, BarChart3Icon, AlertCircleIcon, CheckCircleIcon, XCircleIcon, CalendarIcon, Search, FilterIcon, RefreshCwIcon, ChevronDownIcon, ShieldIcon, EyeIcon, LockIcon, UserIcon, BoxIcon } from 'lucide-react';
import FormulaConfigModal from '../components/modals/FormulaConfigModal';
import ProductionOrderModal from '../components/modals/ProductionOrderModal';
import ProductionControlModal from '../components/modals/ProductionControlModal';
import MaterialInventoryModal from '../components/modals/MaterialInventoryModal';
import ProductionHistoryModal from '../components/modals/ProductionHistoryModal';
import { usePermission } from '../context/PermissionContext';
import { useUser } from '../context/UserContext';
import { toast } from 'sonner';
const ProductionManagement: React.FC = () => {
  // User and permission hooks
  const {
    currentUser
  } = useUser();
  const {
    hasPermission
  } = usePermission();
  // Machine states
  const initialMachines = [{
    id: 1,
    name: 'Máy trộn 1',
    status: 'running',
    product: 'NPK 16-16-8',
    progress: 68,
    startTime: '08:30',
    endTime: '15:30',
    batch: 'LSX-2023-0045',
    operator: 'Nguyễn Văn A',
    details: {
      capacity: '5 tấn/mẻ',
      rpm: '30 RPM',
      temperature: '65°C',
      humidity: '45%',
      mixingTime: '15 phút'
    }
  }, {
    id: 2,
    name: 'Máy trộn 2',
    status: 'idle',
    product: '-',
    progress: 0,
    startTime: '-',
    endTime: '-',
    batch: '-',
    operator: '-',
    details: {
      capacity: '5 tấn/mẻ',
      rpm: '30 RPM',
      temperature: '-',
      humidity: '-',
      mixingTime: '-'
    }
  }, {
    id: 3,
    name: 'Máy đóng gói 1',
    status: 'maintenance',
    product: '-',
    progress: 0,
    startTime: '-',
    endTime: '-',
    batch: '-',
    operator: 'Trần Văn B',
    details: {
      packagingRate: '60 bao/giờ',
      bagWeight: '50 kg',
      currentOutput: '0',
      targetOutput: '300 bao',
      maintenanceType: 'Bảo trì định kỳ'
    }
  }, {
    id: 4,
    name: 'Máy đóng gói 2',
    status: 'error',
    product: 'Ure',
    progress: 45,
    startTime: '09:15',
    endTime: '-',
    batch: 'LSX-2023-0044',
    operator: 'Lê Thị C',
    details: {
      packagingRate: '60 bao/giờ',
      bagWeight: '50 kg',
      currentOutput: '135 bao',
      targetOutput: '300 bao',
      errorCode: 'E-104',
      errorMessage: 'Nhiệt độ vượt ngưỡng an toàn'
    }
  }, {
    id: 5,
    name: 'Máy tạo hạt',
    status: 'running',
    product: 'NPK 20-20-15',
    progress: 32,
    startTime: '10:00',
    endTime: '16:00',
    batch: 'LSX-2023-0046',
    operator: 'Phạm Văn D',
    details: {
      granulationRate: '3 tấn/giờ',
      particleSize: '2-4mm',
      moisture: '12%',
      pressure: '150 bar',
      temperature: '85°C'
    }
  }, {
    id: 6,
    name: 'Máy sấy',
    status: 'running',
    product: 'NPK 20-20-15',
    progress: 28,
    startTime: '10:30',
    endTime: '16:30',
    batch: 'LSX-2023-0046',
    operator: 'Hoàng Thị E',
    details: {
      dryingTemperature: '105°C',
      airflow: 'Cao',
      inputMoisture: '18%',
      targetMoisture: '3%',
      energyConsumption: '45 kW/h'
    }
  }];
  // Production orders
  const initialOrders = [{
    id: 'LSX-2023-0045',
    product: 'NPK 16-16-8',
    quantity: '2,500 kg',
    startDate: '10/05/2023',
    status: 'running',
    priority: 'high',
    assignedTo: 'Nguyễn Văn A',
    completionRate: 68,
    machine: 'Máy trộn 1'
  }, {
    id: 'LSX-2023-0046',
    product: 'NPK 20-20-15',
    quantity: '3,000 kg',
    startDate: '10/05/2023',
    status: 'running',
    priority: 'medium',
    assignedTo: 'Phạm Văn D',
    completionRate: 30,
    machine: 'Máy tạo hạt'
  }, {
    id: 'LSX-2023-0044',
    product: 'Ure',
    quantity: '1,800 kg',
    startDate: '09/05/2023',
    status: 'error',
    priority: 'high',
    assignedTo: 'Lê Thị C',
    completionRate: 45,
    machine: 'Máy đóng gói 2'
  }, {
    id: 'LSX-2023-0043',
    product: 'DAP',
    quantity: '3,200 kg',
    startDate: '08/05/2023',
    status: 'completed',
    priority: 'medium',
    assignedTo: 'Hoàng Thị E',
    completionRate: 100,
    machine: 'Máy trộn 2'
  }, {
    id: 'LSX-2023-0042',
    product: 'NPK 16-16-16',
    quantity: '2,800 kg',
    startDate: '07/05/2023',
    status: 'completed',
    priority: 'low',
    assignedTo: 'Nguyễn Văn A',
    completionRate: 100,
    machine: 'Máy trộn 1'
  }];
  // Formula definitions
  const initialFormulas = [{
    id: 'NPK-16-16-8',
    name: 'NPK 16-16-8',
    components: [{
      name: 'Ure',
      percentage: 34.5,
      amount: '862.5 kg/mẻ'
    }, {
      name: 'DAP',
      percentage: 34.8,
      amount: '870 kg/mẻ'
    }, {
      name: 'KCl',
      percentage: 13.2,
      amount: '330 kg/mẻ'
    }, {
      name: 'Phụ gia',
      percentage: 17.5,
      amount: '437.5 kg/mẻ'
    }],
    productionRate: '15 tấn/ca',
    status: 'active'
  }, {
    id: 'NPK-20-20-15',
    name: 'NPK 20-20-15',
    components: [{
      name: 'Ure',
      percentage: 43.5,
      amount: '1087.5 kg/mẻ'
    }, {
      name: 'DAP',
      percentage: 43.5,
      amount: '1087.5 kg/mẻ'
    }, {
      name: 'KCl',
      percentage: 9.0,
      amount: '225 kg/mẻ'
    }, {
      name: 'Phụ gia',
      percentage: 4.0,
      amount: '100 kg/mẻ'
    }],
    productionRate: '15 tấn/ca',
    status: 'active'
  }, {
    id: 'NPK-16-16-16',
    name: 'NPK 16-16-16',
    components: [{
      name: 'Ure',
      percentage: 34.8,
      amount: '870 kg/mẻ'
    }, {
      name: 'DAP',
      percentage: 34.8,
      amount: '870 kg/mẻ'
    }, {
      name: 'KCl',
      percentage: 26.7,
      amount: '667.5 kg/mẻ'
    }, {
      name: 'Phụ gia',
      percentage: 3.7,
      amount: '92.5 kg/mẻ'
    }],
    productionRate: '18 tấn/ca',
    status: 'active'
  }, {
    id: 'URE-COATING-45',
    name: 'Urê Coating 45%',
    components: [{
      name: 'Urê',
      percentage: 95,
      amount: '950 kg/mẻ'
    }, {
      name: 'Polymer coating',
      percentage: 4,
      amount: '40 kg/mẻ'
    }, {
      name: 'Chất màu',
      percentage: 1,
      amount: '10 kg/mẻ'
    }],
    productionRate: '12 tấn/ca',
    status: 'active'
  }];
  // Material inventory
  const initialMaterials = [{
    id: 'URE-46N',
    name: 'Urê 46% N',
    stock: '95 tấn',
    purity: '99%',
    nitrogenContent: '46.3%',
    location: 'Kho A (A031)',
    status: 'sufficient',
    lastChecked: '10/05/2023 08:00',
    supplier: 'Công ty Phân bón Cà Mau'
  }, {
    id: 'DAP-18-46',
    name: 'DAP 18-46',
    stock: '75 tấn',
    purity: '98%',
    p2o5Content: '46.1%',
    location: 'Kho B (B052)',
    status: 'sufficient',
    lastChecked: '10/05/2023 08:00',
    supplier: 'Công ty DAP Đình Vũ'
  }, {
    id: 'KCL-60K2O',
    name: 'KCl 60% K2O',
    stock: '45 tấn',
    purity: '97%',
    k2oContent: '60.5%',
    location: 'Kho A (A045)',
    status: 'warning',
    lastChecked: '10/05/2023 08:00',
    supplier: 'Công ty TNHH Kali Phú Mỹ'
  }, {
    id: 'PHUGIABENTONITE',
    name: 'Phụ gia & Chất kết dính',
    stock: '12 tấn',
    components: [{
      name: 'Bentonite',
      amount: '12 tấn'
    }, {
      name: 'Coating',
      amount: '5 tấn'
    }, {
      name: 'Chất màu',
      amount: '0.8 tấn'
    }],
    location: 'Kho C (C018)',
    status: 'low',
    lastChecked: '10/05/2023 08:00',
    supplier: 'Công ty Hóa chất Đức Giang'
  }];
  // Production history
  const initialHistory = [{
    batchId: 'LOT-20230508001',
    product: 'NPK 20-20-15',
    quantity: '148.5 tấn (2970 bao)',
    timeframe: '08/05/2023 06:00 - 14:00',
    quality: 'Đạt chuẩn',
    location: 'Kho A (A031)',
    operator: 'Nguyễn Văn A',
    supervisor: 'Trần Minh Quân'
  }, {
    batchId: 'LOT-20230507002',
    product: 'NPK 16-16-16',
    quantity: '175 tấn (3500 bao)',
    timeframe: '07/05/2023 22:00 - 06:00',
    quality: 'Đạt chuẩn',
    location: 'Kho B (B052)',
    operator: 'Phạm Văn D',
    supervisor: 'Trần Minh Quân'
  }, {
    batchId: 'LOT-20230507001',
    product: 'Urê Coating',
    quantity: '118 tấn (2360 bao)',
    timeframe: '07/05/2023 14:00 - 22:00',
    quality: 'Cần kiểm',
    location: 'Kho C (C083)',
    operator: 'Lê Thị C',
    supervisor: 'Nguyễn Thị Hương'
  }, {
    batchId: 'LOT-20230506002',
    product: 'NPK 16-16-8',
    quantity: '150 tấn (3000 bao)',
    timeframe: '06/05/2023 06:00 - 14:00',
    quality: 'Đạt chuẩn',
    location: 'Kho A (A028)',
    operator: 'Hoàng Thị E',
    supervisor: 'Trần Minh Quân'
  }, {
    batchId: 'LOT-20230506001',
    product: 'DAP',
    quantity: '125 tấn (2500 bao)',
    timeframe: '06/05/2023 22:00 - 06:00',
    quality: 'Đạt chuẩn',
    location: 'Kho B (B047)',
    operator: 'Nguyễn Văn A',
    supervisor: 'Nguyễn Thị Hương'
  }];
  // State management
  const [machines, setMachines] = useState(initialMachines);
  const [selectedMachine, setSelectedMachine] = useState<any>(null);
  const [orders, setOrders] = useState(initialOrders);
  const [formulas, setFormulas] = useState(initialFormulas);
  const [materials, setMaterials] = useState(initialMaterials);
  const [history, setHistory] = useState(initialHistory);
  // Modal states
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [showProductionOrderModal, setShowProductionOrderModal] = useState(false);
  const [showProductionControlModal, setShowProductionControlModal] = useState(false);
  const [showMaterialInventoryModal, setShowMaterialInventoryModal] = useState(false);
  const [showProductionHistoryModal, setShowProductionHistoryModal] = useState(false);
  // Filter states
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  // Security states
  const [accessLog, setAccessLog] = useState<{
    time: string;
    user: string;
    action: string;
  }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // Check if user is admin
  const isAdmin = currentUser?.role === 'admin';
  // Load data with security check
  useEffect(() => {
    // Giả lập việc tải dữ liệu từ API với xác thực
    const loadSecureData = async () => {
      setIsLoading(true);
      try {
        // Giả lập API call với token bảo mật
        // const response = await fetch('/api/production', {
        //   headers: {
        //     'Authorization': `Bearer ${token}`,
        //     'X-CSRF-Token': csrfToken
        //   }
        // })
        // Admin users bypass permission checks
        if (!isAdmin && !hasPermission('production.view')) {
          throw new Error('Không có quyền truy cập');
        }
        // Ghi log truy cập
        logAccess('Xem dữ liệu sản xuất');
        // Đợi 1 giây để giả lập tải dữ liệu
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsLoading(false);
      } catch (error) {
        toast.error('Lỗi khi tải dữ liệu: ' + (error as Error).message);
        setIsLoading(false);
      }
    };
    loadSecureData();
  }, [isAdmin, hasPermission]);
  // Ghi log truy cập
  const logAccess = (action: string) => {
    const now = new Date();
    const logEntry = {
      time: now.toLocaleString('vi-VN'),
      user: currentUser?.username || 'Người dùng hiện tại',
      action
    };
    setAccessLog(prev => [logEntry, ...prev]);
    // Trong thực tế, gửi log này đến server
    console.log('Security Log:', logEntry);
  };
  // Machine status helpers
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-green-100 text-green-800';
      case 'idle':
        return 'bg-gray-100 text-gray-800';
      case 'maintenance':
        return 'bg-blue-100 text-blue-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const getStatusText = (status: string) => {
    switch (status) {
      case 'running':
        return 'Đang chạy';
      case 'idle':
        return 'Sẵn sàng';
      case 'maintenance':
        return 'Bảo trì';
      case 'error':
        return 'Lỗi';
      case 'completed':
        return 'Hoàn thành';
      default:
        return 'Không xác định';
    }
  };
  // Material status helpers
  const getMaterialStatusColor = (status: string) => {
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
  const getMaterialStatusText = (status: string) => {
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
  // Action handlers with security logging
  const handleStartMachine = (id: number) => {
    // Admin users bypass permission checks
    if (!isAdmin && !hasPermission('production.control')) {
      toast.error('Bạn không có quyền điều khiển máy sản xuất');
      return;
    }
    logAccess(`Bật máy ID: ${id}`);
    setMachines(machines.map(machine => machine.id === id ? {
      ...machine,
      status: 'running'
    } : machine));
    toast.success(`Đã bật máy thành công`);
  };
  const handleStopMachine = (id: number) => {
    // Admin users bypass permission checks
    if (!isAdmin && !hasPermission('production.control')) {
      toast.error('Bạn không có quyền điều khiển máy sản xuất');
      return;
    }
    logAccess(`Tắt máy ID: ${id}`);
    setMachines(machines.map(machine => machine.id === id ? {
      ...machine,
      status: 'idle'
    } : machine));
    toast.success(`Đã tắt máy thành công`);
  };
  const handleOpenFormulaModal = (machine: any) => {
    // Admin users bypass permission checks
    if (!isAdmin && !hasPermission('production.formula.view')) {
      toast.error('Bạn không có quyền xem công thức sản xuất');
      return;
    }
    logAccess(`Xem công thức cho máy: ${machine.name}`);
    setSelectedMachine(machine);
    setShowFormulaModal(true);
  };
  const handleSaveFormula = (formula: any) => {
    // Admin users bypass permission checks
    if (!isAdmin && !hasPermission('production.formula.edit')) {
      toast.error('Bạn không có quyền chỉnh sửa công thức sản xuất');
      return;
    }
    logAccess(`Lưu công thức: ${formula.id}`);
    // Update formula list
    const existingFormulaIndex = formulas.findIndex(f => f.id === formula.id);
    if (existingFormulaIndex >= 0) {
      const updatedFormulas = [...formulas];
      updatedFormulas[existingFormulaIndex] = formula;
      setFormulas(updatedFormulas);
    } else {
      setFormulas([...formulas, formula]);
    }
    setShowFormulaModal(false);
    toast.success('Đã lưu công thức thành công');
  };
  const handleCreateProductionOrder = () => {
    // Admin users bypass permission checks
    if (!isAdmin && !hasPermission('production.order.create')) {
      toast.error('Bạn không có quyền tạo lệnh sản xuất');
      return;
    }
    logAccess('Tạo lệnh sản xuất mới');
    setShowProductionOrderModal(true);
  };
  const handleSaveProductionOrder = (order: any) => {
    logAccess(`Lưu lệnh sản xuất: ${order.id}`);
    setOrders([...orders, order]);
    setShowProductionOrderModal(false);
    toast.success('Đã tạo lệnh sản xuất mới thành công');
  };
  const handleRefresh = () => {
    logAccess('Làm mới dữ liệu sản xuất');
    toast.info('Đang tải lại dữ liệu...');
    // Giả lập tải lại dữ liệu
    setTimeout(() => {
      toast.success('Đã tải lại dữ liệu thành công');
    }, 1000);
  };
  // Filter machines based on status and search query
  const filteredMachines = machines.filter(machine => {
    if (statusFilter !== 'all' && machine.status !== statusFilter) {
      return false;
    }
    if (searchQuery && !machine.name.toLowerCase().includes(searchQuery.toLowerCase()) && !machine.product.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });
  if (isLoading) {
    return <div className="w-full h-full flex items-center justify-center p-10">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu sản xuất...</p>
          <p className="text-xs text-gray-500 mt-2">
            Vui lòng đợi trong giây lát
          </p>
        </div>
      </div>;
  }
  return <div className="w-full">
      {/* Security banner */}
      <div className="mb-6 bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-md shadow-sm flex items-center justify-between">
        <div className="flex items-center">
          <ShieldIcon className="h-5 w-5 text-indigo-500 mr-2" />
          <div>
            <h2 className="text-indigo-800 font-medium">
              Khu vực quản lý sản xuất bảo mật
            </h2>
            <p className="text-sm text-indigo-600">
              Mọi hoạt động được ghi lại để đảm bảo an toàn
            </p>
          </div>
        </div>
        <div className="flex items-center">
          <LockIcon className="h-4 w-4 text-indigo-500 mr-1" />
          <span className="text-xs text-indigo-600">Cấp độ bảo mật: Cao</span>
        </div>
      </div>

      {/* Header with actions */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold flex items-center">
          <BoxIcon className="h-6 w-6 mr-2 text-indigo-600" />
          Quản lý sản xuất
        </h1>
        <div className="flex space-x-2">
          {/* Admin users bypass permission checks */}
          {(isAdmin || hasPermission('production.order.create')) && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-indigo-700 transition-colors" onClick={handleCreateProductionOrder}>
              <PlusIcon className="h-5 w-5 mr-1" />
              Thêm lệnh sản xuất
            </button>}
          {/* Admin users bypass permission checks */}
          {(isAdmin || hasPermission('production.control')) && <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-blue-700 transition-colors" onClick={() => {
          logAccess('Mở điều khiển sản xuất');
          setShowProductionControlModal(true);
        }}>
              <SettingsIcon className="h-5 w-5 mr-1" />
              Điều khiển sản xuất
            </button>}
          <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700 shadow-sm hover:bg-gray-50 transition-colors" onClick={handleRefresh}>
            <RefreshCwIcon className="h-5 w-5 mr-1" />
            Làm mới
          </button>
        </div>
      </div>

      {/* Dashboard Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm flex items-center border border-gray-100">
          <div className="p-3 bg-green-100 rounded-full mr-4">
            <CheckCircleIcon className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Máy đang hoạt động</p>
            <p className="text-2xl font-semibold">
              {machines.filter(m => m.status === 'running').length}/
              {machines.length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm flex items-center border border-gray-100">
          <div className="p-3 bg-indigo-100 rounded-full mr-4">
            <ClipboardListIcon className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">
              Lệnh sản xuất đang thực hiện
            </p>
            <p className="text-2xl font-semibold">
              {orders.filter(o => o.status === 'running').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm flex items-center border border-gray-100">
          <div className="p-3 bg-red-100 rounded-full mr-4">
            <AlertCircleIcon className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Cảnh báo nguyên liệu</p>
            <p className="text-2xl font-semibold">
              {materials.filter(m => m.status === 'low' || m.status === 'warning').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm flex items-center border border-gray-100">
          <div className="p-3 bg-amber-100 rounded-full mr-4">
            <BarChart3Icon className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Sản lượng hôm nay</p>
            <p className="text-2xl font-semibold">42.5 tấn</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button className="bg-green-50 text-green-700 px-3 py-2 rounded-md flex items-center text-sm hover:bg-green-100 border border-green-100 transition-colors" onClick={() => {
        logAccess('Kiểm tra nguyên liệu');
        setShowMaterialInventoryModal(true);
      }}>
          <ListIcon className="h-4 w-4 mr-2" />
          Kiểm tra nguyên liệu
        </button>
        <button className="bg-blue-50 text-blue-700 px-3 py-2 rounded-md flex items-center text-sm hover:bg-blue-100 border border-blue-100 transition-colors" onClick={() => {
        // Admin users bypass permission checks
        if (!isAdmin && !hasPermission('production.formula.view')) {
          toast.error('Bạn không có quyền xem công thức sản xuất');
          return;
        }
        logAccess('Quản lý công thức');
        setShowFormulaModal(true);
      }}>
          <FileTextIcon className="h-4 w-4 mr-2" />
          Quản lý công thức
        </button>
        <button className="bg-purple-50 text-purple-700 px-3 py-2 rounded-md flex items-center text-sm hover:bg-purple-100 border border-purple-100 transition-colors" onClick={() => {
        logAccess('Xem lịch sử sản xuất');
        setShowProductionHistoryModal(true);
      }}>
          <CalendarIcon className="h-4 w-4 mr-2" />
          Lịch sử sản xuất
        </button>
        <button className="bg-indigo-50 text-indigo-700 px-3 py-2 rounded-md flex items-center text-sm hover:bg-indigo-100 border border-indigo-100 transition-colors" onClick={() => {
        logAccess('Xem log truy cập');
        toast.info('Đang tải nhật ký truy cập...');
      }}>
          <EyeIcon className="h-4 w-4 mr-2" />
          Nhật ký truy cập
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6 border border-gray-100">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center">
            <FilterIcon className="h-5 w-5 text-gray-400 mr-2" />
            <select className="border border-gray-300 rounded-md px-3 py-1.5" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">Tất cả trạng thái</option>
              <option value="running">Đang chạy</option>
              <option value="idle">Sẵn sàng</option>
              <option value="maintenance">Bảo trì</option>
              <option value="error">Lỗi</option>
            </select>
          </div>
          <div className="relative flex-grow max-w-xs">
            <Search className="absolute left-3 top-1/2 -mt-2 h-4 w-4 text-gray-400" />
            <input type="text" placeholder="Tìm kiếm máy, sản phẩm..." className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <button className="ml-auto bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-gray-200" onClick={handleRefresh}>
            <RefreshCwIcon className="h-4 w-4 mr-2" />
            Làm mới dữ liệu
          </button>
        </div>
      </div>

      {/* Machine Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {filteredMachines.map(machine => <div key={machine.id} className="bg-white rounded-lg shadow-sm border border-gray-100 transition-shadow hover:shadow-md">
            <div className="p-6 border-b flex justify-between items-center">
              <div>
                <h2 className="text-lg font-medium">{machine.name}</h2>
                <div className="flex items-center mt-1">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(machine.status)}`}>
                    {getStatusText(machine.status)}
                  </span>
                  {machine.batch !== '-' && <span className="ml-2 text-xs text-gray-500">
                      Mã lệnh: {machine.batch}
                    </span>}
                </div>
              </div>
              <div className="flex space-x-1">
                {machine.status === 'running' && (isAdmin || hasPermission('production.control')) && <button className="p-2 rounded-full bg-yellow-100 text-yellow-600 hover:bg-yellow-200" onClick={() => handleStopMachine(machine.id)} title="Dừng máy">
                      <PauseIcon className="h-5 w-5" />
                    </button>}
                {(machine.status === 'idle' || machine.status === 'error') && (isAdmin || hasPermission('production.control')) && <button className="p-2 rounded-full bg-green-100 text-green-600 hover:bg-green-200" onClick={() => handleStartMachine(machine.id)} title="Bật máy">
                      <PlayIcon className="h-5 w-5" />
                    </button>}
                {(isAdmin || hasPermission('production.formula.view')) && <button className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200" onClick={() => handleOpenFormulaModal(machine)} title="Cài đặt">
                    <SettingsIcon className="h-5 w-5" />
                  </button>}
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Sản phẩm</p>
                  <p className="font-medium">{machine.product}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Thời gian</p>
                  <p className="font-medium">
                    {machine.startTime} - {machine.endTime}
                  </p>
                </div>
              </div>
              {/* Additional details */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Vận hành bởi</p>
                  <div className="flex items-center">
                    <UserIcon className="h-3 w-3 mr-1 text-gray-400" />
                    <p className="font-medium">{machine.operator}</p>
                  </div>
                </div>
                {Object.entries(machine.details).slice(0, 1).map(([key, value]) => <div key={key}>
                      <p className="text-sm text-gray-500">
                        {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                      </p>
                      <p className="font-medium">{value as string}</p>
                    </div>)}
              </div>
              {/* Collapsible details */}
              <div className="mb-4">
                <details className="text-sm">
                  <summary className="cursor-pointer text-indigo-600 flex items-center">
                    <span>Xem thêm thông số</span>
                    <ChevronDownIcon className="h-4 w-4 ml-1" />
                  </summary>
                  <div className="mt-2 pt-2 border-t grid grid-cols-2 gap-x-4 gap-y-2">
                    {Object.entries(machine.details).slice(1).map(([key, value]) => <div key={key}>
                          <p className="text-xs text-gray-500">
                            {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                          </p>
                          <p className="text-sm font-medium">
                            {value as string}
                          </p>
                        </div>)}
                  </div>
                </details>
              </div>
              {machine.status === 'running' && <div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm text-gray-500">Tiến độ</p>
                    <p className="text-sm font-medium">{machine.progress}%</p>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-indigo-600 h-2.5 rounded-full" style={{
                width: `${machine.progress}%`
              }}></div>
                  </div>
                </div>}
              {machine.status === 'error' && <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-700 flex items-start">
                    <AlertCircleIcon className="h-4 w-4 mr-1 mt-0.5 flex-shrink-0" />
                    <span>
                      Lỗi:{' '}
                      {machine.details.errorMessage || 'Nhiệt độ vượt ngưỡng an toàn. Vui lòng kiểm tra hệ thống làm mát.'}
                    </span>
                  </p>
                </div>}
              {machine.status === 'maintenance' && <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <p className="text-sm text-blue-700 flex items-start">
                    <SettingsIcon className="h-4 w-4 mr-1 mt-0.5 flex-shrink-0" />
                    <span>
                      Đang trong quá trình{' '}
                      {machine.details.maintenanceType || 'bảo trì định kỳ'}. Dự
                      kiến hoàn thành: 15:30.
                    </span>
                  </p>
                </div>}
              <button className="mt-4 w-full bg-gray-100 text-gray-700 py-2 rounded-md hover:bg-gray-200 transition-colors" onClick={() => {
            logAccess(`Xem chi tiết máy: ${machine.name}`);
            setSelectedMachine(machine);
          }}>
                Xem chi tiết
              </button>
            </div>
          </div>)}
      </div>

      {/* Material Inventory Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-6">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-lg font-medium flex items-center">
            <ListIcon className="h-5 w-5 mr-2 text-indigo-600" />
            Tình trạng nguyên liệu
          </h2>
          <button className="px-3 py-1.5 text-sm bg-green-50 text-green-700 rounded-md hover:bg-green-100 border border-green-100 transition-colors" onClick={() => {
          logAccess('Xem tất cả nguyên liệu');
          setShowMaterialInventoryModal(true);
        }}>
            Xem tất cả
          </button>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nguyên liệu
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tồn kho
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vị trí
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cập nhật cuối
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {materials.map(material => <tr key={material.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {material.name}
                      </div>
                      <div className="text-xs text-gray-500">{material.id}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {material.stock}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {material.location}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getMaterialStatusColor(material.status)}`}>
                        {getMaterialStatusText(material.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {material.lastChecked}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Production Orders */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-6">
        <div className="p-6 border-b">
          <h2 className="text-lg font-medium flex items-center">
            <ClipboardListIcon className="h-5 w-5 mr-2 text-indigo-600" />
            Lệnh sản xuất gần đây
          </h2>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã lệnh
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sản phẩm
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Số lượng
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày bắt đầu
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tiến độ
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map(order => <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">{order.id}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {order.product}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {order.quantity}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {order.startDate}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 rounded-full h-2.5 mr-2">
                          <div className="bg-indigo-600 h-2.5 rounded-full" style={{
                        width: `${order.completionRate}%`
                      }}></div>
                        </div>
                        <span className="text-xs font-medium">
                          {order.completionRate}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button className="text-indigo-600 hover:text-indigo-900 text-sm" onClick={() => {
                    logAccess(`Xem chi tiết lệnh: ${order.id}`);
                  }}>
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Security footer */}
      <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-4 text-center text-xs text-gray-500">
        <div className="flex items-center justify-center mb-2">
          <ShieldIcon className="h-4 w-4 mr-1 text-indigo-500" />
          <span>Hệ thống được bảo vệ bởi công nghệ mã hóa 256-bit</span>
        </div>
        <p>
          Mọi hoạt động trên hệ thống đều được ghi lại và giám sát. Không chia
          sẻ thông tin đăng nhập với người khác.
        </p>
      </div>

      {/* Modals */}
      {showFormulaModal && <FormulaConfigModal onClose={() => {
      setShowFormulaModal(false);
      logAccess('Đóng modal công thức');
    }} selectedMachine={selectedMachine} onSave={handleSaveFormula} formulas={formulas} />}
      {showProductionOrderModal && <ProductionOrderModal onClose={() => {
      setShowProductionOrderModal(false);
      logAccess('Đóng modal lệnh sản xuất');
    }} onSave={handleSaveProductionOrder} formulas={formulas} machines={machines} />}
      {showProductionControlModal && <ProductionControlModal onClose={() => {
      setShowProductionControlModal(false);
      logAccess('Đóng modal điều khiển sản xuất');
    }} onSave={updatedMachines => {
      console.log('Saved machine settings:', updatedMachines);
      logAccess('Lưu cài đặt điều khiển sản xuất');
      setShowProductionControlModal(false);
      toast.success('Đã lưu cài đặt điều khiển thành công');
    }} />}
      {showMaterialInventoryModal && <MaterialInventoryModal onClose={() => {
      setShowMaterialInventoryModal(false);
      logAccess('Đóng modal kiểm tra nguyên liệu');
    }} materials={materials} onSave={updatedMaterials => {
      setMaterials(updatedMaterials);
      logAccess('Cập nhật thông tin nguyên liệu');
      setShowMaterialInventoryModal(false);
      toast.success('Đã cập nhật thông tin nguyên liệu thành công');
    }} />}
      {showProductionHistoryModal && <ProductionHistoryModal onClose={() => {
      setShowProductionHistoryModal(false);
      logAccess('Đóng modal lịch sử sản xuất');
    }} history={history} />}
    </div>;
};
export default ProductionManagement;