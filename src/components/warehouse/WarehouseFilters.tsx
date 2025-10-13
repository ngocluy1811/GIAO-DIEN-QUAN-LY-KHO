import React, { useEffect, useState } from 'react';
import { XIcon } from 'lucide-react';
import { warehouseService, FilterOptions, StatusOption } from '../../services/WarehouseService';

type WarehouseFiltersProps = {
  warehouseId: number;
  filters: {
    status: string;
    product: string;
    capacity: string;
  };
  onFilterChange: (name: string, value: string) => void;
  onClose: () => void;
};

const WarehouseFilters: React.FC<WarehouseFiltersProps> = ({
  warehouseId,
  filters,
  onFilterChange,
  onClose
}) => {
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        setLoading(true);
        console.log('🔍 Loading filter options for warehouse:', warehouseId);
        const options = await warehouseService.getFilterOptions(warehouseId);
        console.log('📊 Filter options loaded:', options);
        setFilterOptions(options);
      } catch (error) {
        console.error('❌ Error loading filter options:', error);
        // Fallback to empty options
        setFilterOptions({
          products: [],
          statuses: [],
          capacityRanges: []
        });
      } finally {
        setLoading(false);
      }
    };

    if (warehouseId) {
      loadFilterOptions();
    }
  }, [warehouseId]);
  if (loading) {
    return (
      <div className="bg-white p-4 border-b border-gray-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-700">Bộ lọc</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
          <span className="ml-2 text-gray-600">Đang tải dữ liệu...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 border-b border-gray-200 shadow-sm">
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
          <select 
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            value={filters.status} 
            onChange={e => onFilterChange('status', e.target.value)}
          >
            <option value="all">Tất cả trạng thái</option>
            {filterOptions?.statuses.map(status => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
          {/* Status legend */}
          <div className="mt-2 flex flex-wrap gap-2">
            {filterOptions?.statuses.map(status => (
              <div key={status.value} className="flex items-center text-xs">
                <div 
                  className={`w-3 h-3 rounded-full mr-1 ${
                    status.color === 'gray' ? 'bg-gray-400' :
                    status.color === 'green' ? 'bg-green-400' :
                    status.color === 'blue' ? 'bg-blue-400' :
                    status.color === 'yellow' ? 'bg-yellow-400' :
                    status.color === 'orange' ? 'bg-orange-400' :
                    status.color === 'red' ? 'bg-red-400' : 'bg-gray-400'
                  }`}
                ></div>
                <span className="text-gray-600">{status.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Sản phẩm
          </label>
          <select 
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            value={filters.product} 
            onChange={e => onFilterChange('product', e.target.value)}
          >
            <option value="all">Tất cả sản phẩm</option>
            {filterOptions?.products.map(product => (
              <option key={product.value} value={product.value}>
                {product.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Công suất
          </label>
          <select 
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            value={filters.capacity} 
            onChange={e => onFilterChange('capacity', e.target.value)}
          >
            <option value="all">Tất cả công suất</option>
            {filterOptions?.capacityRanges.map(range => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <button 
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors mr-2" 
          onClick={() => {
            onFilterChange('status', 'all');
            onFilterChange('product', 'all');
            onFilterChange('capacity', 'all');
          }}
        >
          Xóa bộ lọc
        </button>
        <button 
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors" 
          onClick={onClose}
        >
          Áp dụng
        </button>
      </div>
    </div>
  );
};
export default WarehouseFilters;