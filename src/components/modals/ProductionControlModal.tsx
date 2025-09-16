import React, { useState } from 'react';
import { XIcon, PlayIcon, PauseIcon, ClockIcon, AlertCircleIcon, CheckCircleIcon, SlashIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
type ProductionControlModalProps = {
  onClose: () => void;
  onSave: (data: any) => void;
};
type Machine = {
  id: number;
  name: string;
  status: 'running' | 'stopped' | 'maintenance' | 'error';
  product: string;
  startTime: string;
  endTime: string;
  progress: number;
  operator: string;
};
const ProductionControlModal: React.FC<ProductionControlModalProps> = ({
  onClose,
  onSave
}) => {
  const {
    isButtonVisible
  } = usePermission();
  // If user doesn't have permission to see this form, don't render it
  if (!isButtonVisible('form_production_control')) {
    return null;
  }
  const [machines, setMachines] = useState<Machine[]>([{
    id: 1,
    name: 'Máy đóng gói 01',
    status: 'running',
    product: 'NPK 16-16-8',
    startTime: '08:00',
    endTime: '16:00',
    progress: 65,
    operator: 'Nguyễn Văn A'
  }, {
    id: 2,
    name: 'Máy trộn 01',
    status: 'stopped',
    product: 'Ure',
    startTime: '07:30',
    endTime: '15:30',
    progress: 0,
    operator: 'Trần Thị B'
  }, {
    id: 3,
    name: 'Dây chuyền sản xuất 02',
    status: 'maintenance',
    product: 'DAP',
    startTime: '06:00',
    endTime: '18:00',
    progress: 30,
    operator: 'Lê Văn C'
  }, {
    id: 4,
    name: 'Máy đóng gói 02',
    status: 'error',
    product: 'Kali',
    startTime: '09:00',
    endTime: '17:00',
    progress: 45,
    operator: 'Phạm Thị D'
  }]);
  const toggleMachineStatus = (machineId: number) => {
    if (!isButtonVisible('btn_production_control_start') && !isButtonVisible('btn_production_control_stop')) return;
    setMachines(prevMachines => prevMachines.map(machine => machine.id === machineId ? {
      ...machine,
      status: machine.status === 'running' ? 'stopped' : 'running'
    } : machine));
  };
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'stopped':
        return <PauseIcon className="h-5 w-5 text-yellow-500" />;
      case 'maintenance':
        return <SlashIcon className="h-5 w-5 text-blue-500" />;
      case 'error':
        return <AlertCircleIcon className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };
  const getStatusText = (status: string) => {
    switch (status) {
      case 'running':
        return 'Đang chạy';
      case 'stopped':
        return 'Đã dừng';
      case 'maintenance':
        return 'Bảo trì';
      case 'error':
        return 'Lỗi';
      default:
        return status;
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'stopped':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'maintenance':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl">
        <div className="bg-blue-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <SlashIcon className="h-6 w-6 mr-2" />
            Quản lý sản xuất
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium">Trạng thái máy móc</h3>
            {isButtonVisible('btn_production_control_schedule') && <button className="bg-blue-100 text-blue-700 px-4 py-2 rounded-md flex items-center text-sm hover:bg-blue-200">
                <ClockIcon className="h-4 w-4 mr-2" />
                Lịch sản xuất
              </button>}
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Máy
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sản phẩm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tiến độ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {machines.map(machine => <tr key={machine.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {machine.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {machine.operator}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(machine.status)}`}>
                        <span className="flex items-center">
                          {getStatusIcon(machine.status)}
                          <span className="ml-1">
                            {getStatusText(machine.status)}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {machine.product}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className="bg-blue-600 h-2.5 rounded-full" style={{
                      width: `${machine.progress}%`
                    }}></div>
                      </div>
                      <span className="text-xs text-gray-500 mt-1">
                        {machine.progress}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {machine.startTime} - {machine.endTime}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {machine.status !== 'maintenance' && machine.status !== 'error' && <>
                            {machine.status === 'running' && isButtonVisible('btn_production_control_stop') && <button onClick={() => toggleMachineStatus(machine.id)} className="text-yellow-600 hover:text-yellow-900 mr-2">
                                  <PauseIcon className="h-5 w-5" />
                                </button>}
                            {machine.status === 'stopped' && isButtonVisible('btn_production_control_start') && <button onClick={() => toggleMachineStatus(machine.id)} className="text-green-600 hover:text-green-900 mr-2">
                                  <PlayIcon className="h-5 w-5" />
                                </button>}
                          </>}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-md p-4">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Thông tin sản xuất hôm nay
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-3 rounded-md border border-blue-100">
                <div className="text-sm text-gray-500">Tổng sản lượng</div>
                <div className="text-xl font-semibold">24,500 kg</div>
              </div>
              <div className="bg-white p-3 rounded-md border border-blue-100">
                <div className="text-sm text-gray-500">Hiệu suất</div>
                <div className="text-xl font-semibold">87%</div>
              </div>
              <div className="bg-white p-3 rounded-md border border-blue-100">
                <div className="text-sm text-gray-500">Thời gian hoạt động</div>
                <div className="text-xl font-semibold">6.5 giờ</div>
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-3 mt-6">
            {isButtonVisible('btn_production_control_cancel') && <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                Đóng
              </button>}
            {isButtonVisible('btn_production_control_save') && <button onClick={() => {
            onSave(machines);
            onClose();
          }} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                Lưu thay đổi
              </button>}
          </div>
        </div>
      </div>
    </div>;
};
export default ProductionControlModal;