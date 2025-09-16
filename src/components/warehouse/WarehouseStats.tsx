import React from 'react';
import { PackageIcon, PercentIcon, AlertCircleIcon, LayoutDashboardIcon, ArchiveIcon } from 'lucide-react';
type WarehouseStatsProps = {
  stats: {
    totalCells: number;
    occupiedCells: number;
    fullCells: number;
    averageCapacity: number;
    alerts: number;
  };
};
const WarehouseStats: React.FC<WarehouseStatsProps> = ({
  stats
}) => {
  return <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 p-4">
      <div className="bg-white rounded-lg shadow-sm p-4 flex items-center">
        <div className="p-3 rounded-full bg-indigo-100 mr-4">
          <LayoutDashboardIcon className="h-6 w-6 text-indigo-600" />
        </div>
        <div>
          <div className="text-sm text-gray-500">Tổng số vị trí</div>
          <div className="text-xl font-semibold">{stats.totalCells}</div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4 flex items-center">
        <div className="p-3 rounded-full bg-green-100 mr-4">
          <PackageIcon className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <div className="text-sm text-gray-500">Vị trí có hàng</div>
          <div className="text-xl font-semibold">{stats.occupiedCells}</div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4 flex items-center">
        <div className="p-3 rounded-full bg-red-100 mr-4">
          <ArchiveIcon className="h-6 w-6 text-red-600" />
        </div>
        <div>
          <div className="text-sm text-gray-500">Vị trí đầy</div>
          <div className="text-xl font-semibold">{stats.fullCells}</div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4 flex items-center">
        <div className="p-3 rounded-full bg-yellow-100 mr-4">
          <PercentIcon className="h-6 w-6 text-yellow-600" />
        </div>
        <div>
          <div className="text-sm text-gray-500">Công suất trung bình</div>
          <div className="text-xl font-semibold">{stats.averageCapacity}%</div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4 flex items-center">
        <div className="p-3 rounded-full bg-orange-100 mr-4">
          <AlertCircleIcon className="h-6 w-6 text-orange-600" />
        </div>
        <div>
          <div className="text-sm text-gray-500">Cảnh báo</div>
          <div className="text-xl font-semibold">{stats.alerts}</div>
        </div>
      </div>
    </div>;
};
export default WarehouseStats;