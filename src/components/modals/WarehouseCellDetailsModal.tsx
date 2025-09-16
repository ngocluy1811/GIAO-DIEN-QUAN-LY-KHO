import React, { useState } from 'react';
import { XIcon, CheckIcon } from 'lucide-react';
type WarehouseCellDetailsModalProps = {
  onClose: () => void;
  cell: any;
};
const WarehouseCellDetailsModal: React.FC<WarehouseCellDetailsModalProps> = ({
  onClose,
  cell
}) => {
  const [activeTab, setActiveTab] = useState('info');
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl">
        {/* Header */}
        <div className="bg-indigo-500 text-white p-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-lg font-semibold flex items-center">
            <span className="text-red-200 mr-2">📍</span>
            CHI TIẾT VỊ TRÍ {cell.code}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Location Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-3">
                Thông tin vị trí
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Mã vị trí:</span>
                  <span className="font-medium">{cell.code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Kích thước:</span>
                  <span className="font-medium">{cell.dimensions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sức chứa:</span>
                  <span className="font-medium">
                    {cell.maxCapacity} bao (50kg/bao)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Hiện tại:</span>
                  <span className="font-medium">
                    {cell.currentAmount}/{cell.maxCapacity} bao
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Trạng thái:</span>
                  <span className="font-medium">
                    {cell.capacity === 0 ? 'Trống (0%)' : cell.capacity < 40 ? 'Thấp (10-39%)' : cell.capacity < 70 ? 'Trung bình (40-69%)' : cell.capacity < 90 ? 'Cao (70-89%)' : 'Đầy (90-100%)'}
                  </span>
                </div>
              </div>
            </div>
            {/* Environment Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-3">
                Môi trường
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nhiệt độ:</span>
                  <span className="font-medium flex items-center">
                    {cell.temperature}°C
                    <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Độ ẩm:</span>
                  <span className="font-medium flex items-center">
                    {cell.humidity}%
                    <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Thông gió:</span>
                  <span className="font-medium flex items-center">
                    Hoạt động
                    <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cảm biến:</span>
                  <span className="font-medium flex items-center">
                    Bình thường
                    <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tình trạng:</span>
                  <span className="font-medium flex items-center">
                    Hoạt động
                    <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                  </span>
                </div>
              </div>
            </div>
          </div>
          {/* Product Details */}
          {cell.product && <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-800 mb-3">
                Chi tiết sản phẩm
              </h3>
              <div className="border-l-4 border-blue-500 pl-4 py-1">
                <h4 className="font-medium">{cell.product}</h4>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  <div>
                    <p className="text-sm text-gray-600">Số lượng:</p>
                    <p className="font-medium">
                      {cell.currentAmount}/{cell.maxCapacity} bao
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Trọng lượng:</p>
                    <p className="font-medium">{cell.currentAmount * 50} kg</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Lô sản xuất:</p>
                    <p className="font-medium">{cell.lotNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Ngày sản xuất:</p>
                    <p className="font-medium">{cell.productionDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Hạn sử dụng:</p>
                    <p className="font-medium">{cell.expiryDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Nhà cung cấp:</p>
                    <p className="font-medium">{cell.supplier}</p>
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">Vị trí trong ô:</p>
                  <p className="font-medium">Kệ 1,2,3,4</p>
                </div>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">Loại bao:</p>
                  <p className="font-medium">Bao PP 50kg</p>
                </div>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">Trạng thái:</p>
                  <div className="flex space-x-2">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      Trung bình
                    </span>
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      Tốt
                    </span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      Xuất sắc
                    </span>
                  </div>
                </div>
              </div>
            </div>}
          {/* Staff Responsible */}
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-800 mb-3">
              Nhân viên phụ trách
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Chính:</p>
                <p className="font-medium flex items-center">
                  {cell.staffResponsible[0].name} ({cell.staffResponsible[0].id}
                  )
                  <span className="ml-2 w-2 h-2 bg-green-500 rounded-full"></span>
                  <span className="ml-1 text-xs text-green-600">Ca 1</span>
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Hỗ trợ:</p>
                <p className="font-medium flex items-center">
                  {cell.staffResponsible[1].name} ({cell.staffResponsible[1].id}
                  )
                  <span className="ml-2 w-2 h-2 bg-green-500 rounded-full"></span>
                  <span className="ml-1 text-xs text-green-600">Ca 1</span>
                </p>
              </div>
            </div>
          </div>
          {/* Recent Activities */}
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-800 mb-3">
              Hoạt động gần đây
            </h3>
            <ul className="space-y-2">
              {cell.recentActivities.map((activity: any, index: number) => <li key={index} className="flex items-start">
                  <span className="mr-2">•</span>
                  <span className="text-gray-600">{activity.time} -</span>
                  <span className="ml-1">{activity.activity}</span>
                  {activity.completed && <CheckIcon className="h-4 w-4 text-green-500 ml-1 mt-0.5" />}
                </li>)}
            </ul>
          </div>
          {/* Forklift Information */}
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-800 mb-3">
              Thông tin xe nâng
            </h3>
            <div className="bg-gray-50 p-3 rounded-md">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Mã xe:</p>
                  <p className="font-medium">XN-003 (Toyota 2.5T)</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Trạng thái:</p>
                  <p className="font-medium text-green-600">Hoạt động</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Lần cuối:</p>
                  <p className="font-medium">18:30</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Vị trí:</p>
                  <p className="font-medium">B2</p>
                </div>
              </div>
            </div>
          </div>
          {/* Action Buttons */}
          <div className="mt-8 flex justify-center space-x-3">
            <button className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
              Nhập hàng
            </button>
            <button className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600">
              Xuất hàng
            </button>
            <button className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600">
              Bảo trì
            </button>
            <button className="px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600">
              Báo cáo
            </button>
          </div>
        </div>
      </div>
    </div>;
};
export default WarehouseCellDetailsModal;