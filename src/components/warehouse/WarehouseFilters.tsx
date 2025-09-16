import React from 'react';
import { XIcon } from 'lucide-react';
type WarehouseFiltersProps = {
  filters: {
    status: string;
    product: string;
    capacity: string;
  };
  onFilterChange: (name: string, value: string) => void;
  onClose: () => void;
};
const WarehouseFilters: React.FC<WarehouseFiltersProps> = ({
  filters,
  onFilterChange,
  onClose
}) => {
  return <div className="bg-white p-4 border-b border-gray-200 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-700">Bộ lọc</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
          <XIcon className="h-5 w-5" />
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Trạng thái
          </label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filters.status} onChange={e => onFilterChange('status', e.target.value)}>
            <option value="all">Tất cả trạng thái</option>
            <option value="empty">Trống</option>
            <option value="low">Thấp (10-39%)</option>
            <option value="medium">Trung bình (40-69%)</option>
            <option value="high">Cao (70-89%)</option>
            <option value="full">Đầy (90-100%)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Sản phẩm
          </label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filters.product} onChange={e => onFilterChange('product', e.target.value)}>
            <option value="all">Tất cả sản phẩm</option>
            <option value="NPK 16-16-8">NPK 16-16-8</option>
            <option value="Ure">Ure</option>
            <option value="DAP">DAP</option>
            <option value="Kali">Kali</option>
            <option value="Lân">Lân</option>
            <option value="Quick">Quick</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Công suất
          </label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filters.capacity} onChange={e => onFilterChange('capacity', e.target.value)}>
            <option value="all">Tất cả công suất</option>
            <option value="under50">Dưới 50%</option>
            <option value="50to80">50% - 80%</option>
            <option value="over80">Trên 80%</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors mr-2" onClick={() => {
        onFilterChange('status', 'all');
        onFilterChange('product', 'all');
        onFilterChange('capacity', 'all');
      }}>
          Xóa bộ lọc
        </button>
        <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors" onClick={onClose}>
          Áp dụng
        </button>
      </div>
    </div>;
};
export default WarehouseFilters;