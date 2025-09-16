import React from 'react';
type WarehouseGridProps = {
  cells: any[];
  onCellClick: (cell: any) => void;
};
const WarehouseGrid: React.FC<WarehouseGridProps> = ({
  cells,
  onCellClick
}) => {
  // Get color based on capacity
  const getCellColor = (capacity: number) => {
    if (capacity === 0) return 'bg-gray-100';
    if (capacity < 40) return 'bg-green-100';
    if (capacity < 70) return 'bg-yellow-100';
    if (capacity < 90) return 'bg-orange-100';
    return 'bg-red-100';
  };
  const getCellBorderColor = (capacity: number) => {
    if (capacity === 0) return 'border-gray-200';
    if (capacity < 40) return 'border-green-300';
    if (capacity < 70) return 'border-yellow-300';
    if (capacity < 90) return 'border-orange-300';
    return 'border-red-300';
  };
  const getCellTextColor = (capacity: number) => {
    if (capacity === 0) return 'text-gray-500';
    if (capacity < 40) return 'text-green-800';
    if (capacity < 70) return 'text-yellow-800';
    if (capacity < 90) return 'text-orange-800';
    return 'text-red-800';
  };
  // Calculate grid dimensions
  const getGridDimensions = () => {
    if (!cells.length) return {
      rows: 10,
      columns: 10
    };
    const maxRow = Math.max(...cells.map(cell => cell.position.y)) + 1;
    const maxCol = Math.max(...cells.map(cell => cell.position.x)) + 1;
    return {
      rows: maxRow,
      columns: maxCol
    };
  };
  const {
    columns
  } = getGridDimensions();
  // Dynamically set grid columns based on actual data
  const gridColumnsClass = `grid-cols-${Math.min(columns, 12)}`;
  return <div className={`grid gap-3`} style={{
    gridTemplateColumns: `repeat(${Math.min(columns, 12)}, minmax(0, 1fr))`
  }}>
      {cells.map(cell => <div key={cell.id} onClick={() => onCellClick(cell)} className={`${getCellColor(cell.capacity)} ${getCellBorderColor(cell.capacity)} rounded-lg border-2 p-3 cursor-pointer hover:shadow-md transition-shadow relative overflow-hidden`}>
          <div className="flex justify-between items-center">
            <span className="font-bold text-gray-700">{cell.code}</span>
            {cell.capacity > 90 && <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded">
                !
              </span>}
          </div>
          {cell.capacity > 0 ? <div className="mt-2">
              <div className="text-xs font-medium truncate">{cell.product}</div>
              <div className="mt-2">
                <div className="flex items-center space-x-1">
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className={`h-full ${cell.capacity > 90 ? 'bg-red-500' : cell.capacity > 70 ? 'bg-orange-500' : cell.capacity > 40 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{
                width: `${cell.capacity}%`
              }}></div>
                  </div>
                  <span className={`text-xs font-medium ${getCellTextColor(cell.capacity)}`}>
                    {cell.capacity}%
                  </span>
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500 truncate">
                {cell.currentAmount}/{cell.maxCapacity}
              </div>
            </div> : <div className="mt-2 flex flex-col items-center justify-center h-16">
              <span className="text-xs text-gray-400">Vị trí trống</span>
            </div>}
        </div>)}
    </div>;
};
export default WarehouseGrid;