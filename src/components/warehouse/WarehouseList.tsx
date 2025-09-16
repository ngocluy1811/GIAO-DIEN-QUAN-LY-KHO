import React from 'react';
import { CheckCircleIcon, XCircleIcon, AlertCircleIcon, ClockIcon, PackageIcon, User, EyeIcon, EditIcon, TrashIcon } from 'lucide-react';
type WarehouseListProps = {
  cells: any[];
  onCellClick: (cell: any) => void;
  userRole: string;
};
const WarehouseList: React.FC<WarehouseListProps> = ({
  cells,
  onCellClick,
  userRole
}) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'empty':
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 flex items-center">
            <XCircleIcon className="h-3 w-3 mr-1" />
            Trống
          </span>;
      case 'low':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 flex items-center">
            <CheckCircleIcon className="h-3 w-3 mr-1" />
            Thấp
          </span>;
      case 'medium':
        return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 flex items-center">
            <CheckCircleIcon className="h-3 w-3 mr-1" />
            Trung bình
          </span>;
      case 'high':
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800 flex items-center">
            <AlertCircleIcon className="h-3 w-3 mr-1" />
            Cao
          </span>;
      case 'full':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800 flex items-center">
            <AlertCircleIcon className="h-3 w-3 mr-1" />
            Đầy
          </span>;
      default:
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
            Không xác định
          </span>;
    }
  };
  const canEdit = ['admin', 'warehouse'].includes(userRole);
  const canDelete = ['admin'].includes(userRole);
  return <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Vị trí
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Sản phẩm
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Số lượng
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Trạng thái
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Nhân viên phụ trách
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Cập nhật cuối
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {cells.map(cell => <tr key={cell.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 whitespace-nowrap">
                <div className="font-medium text-gray-900">{cell.code}</div>
                <div className="text-xs text-gray-500">{cell.dimensions}</div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {cell.product ? <div>
                    <div className="text-sm font-medium text-gray-900">
                      {cell.product}
                    </div>
                    <div className="text-xs text-gray-500">
                      {cell.lotNumber}
                    </div>
                  </div> : <div className="text-sm text-gray-500">-</div>}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {cell.capacity > 0 ? <div>
                    <div className="text-sm font-medium">
                      {cell.currentAmount}/{cell.maxCapacity}
                    </div>
                    <div className="w-24 h-2 bg-gray-200 rounded-full mt-1">
                      <div className={`h-full rounded-full ${cell.capacity > 90 ? 'bg-red-500' : cell.capacity > 70 ? 'bg-orange-500' : cell.capacity > 40 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{
                  width: `${cell.capacity}%`
                }}></div>
                    </div>
                  </div> : <div className="text-sm text-gray-500">0/0</div>}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {getStatusBadge(cell.status)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {cell.staffResponsible && cell.staffResponsible.length > 0 ? <div className="flex items-center">
                    <div className="bg-indigo-100 p-1 rounded-full">
                      <User className="h-4 w-4 text-indigo-600" />
                    </div>
                    <div className="ml-2">
                      <div className="text-sm font-medium text-gray-900">
                        {cell.staffResponsible[0].name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {cell.staffResponsible[0].id}
                      </div>
                    </div>
                  </div> : <div className="text-sm text-gray-500">-</div>}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <div className="text-sm text-gray-500 flex items-center">
                  <ClockIcon className="h-3 w-3 mr-1" />
                  {cell.lastUpdated || '-'}
                </div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm">
                <div className="flex space-x-2">
                  <button onClick={() => onCellClick(cell)} className="p-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100" title="Xem chi tiết">
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  {canEdit && <button className="p-1 bg-green-50 text-green-600 rounded hover:bg-green-100" title="Chỉnh sửa">
                      <EditIcon className="h-4 w-4" />
                    </button>}
                  {canDelete && <button className="p-1 bg-red-50 text-red-600 rounded hover:bg-red-100" title="Xóa">
                      <TrashIcon className="h-4 w-4" />
                    </button>}
                </div>
              </td>
            </tr>)}
        </tbody>
      </table>
    </div>;
};
export default WarehouseList;