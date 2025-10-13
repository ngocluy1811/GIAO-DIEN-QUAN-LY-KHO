import React, { useState, useEffect } from 'react';
import MaintenanceWarningOverlay from './MaintenanceWarningOverlay';
import { apiService } from '../../services/ApiService';

type WarehouseGridProps = {
  cells: any[];
  onCellClick: (cell: any) => void;
};
const WarehouseGrid: React.FC<WarehouseGridProps> = ({
  cells,
  onCellClick
}) => {
  // State for maintenance data
  const [maintenanceData, setMaintenanceData] = useState<{[cellId: number]: any}>({});
  const [loadingMaintenance, setLoadingMaintenance] = useState(false);

  // Load maintenance data for all cells with debounce
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const loadMaintenanceData = async () => {
      if (loadingMaintenance || cells.length === 0) return;
      
      // Debug logs removed for cleaner console
      setLoadingMaintenance(true);
      try {
        // Get all cell IDs
        const cellIds = cells.map(cell => cell.id).join(',');
        
        // Call bulk API to get maintenance data for all cells at once
        const response = await apiService.get(`/maintenance/cells/bulk?cellIds=${cellIds}`) as any;
        
        if (response.success && response.data) {
          // Convert the response data to our maintenance map format
          const maintenanceMap: {[cellId: number]: any} = {};
          Object.keys(response.data).forEach(cellIdStr => {
            const cellId = parseInt(cellIdStr);
            const maintenance = response.data[cellId];
            if (maintenance) {
              // Debug logs removed for cleaner console
              maintenanceMap[cellId] = maintenance;
            }
          });
          
          // Debug logs removed for cleaner console
          setMaintenanceData(maintenanceMap);
        }
      } catch (error) {
        console.error('Error loading maintenance data:', error);
        // Fallback to individual cell requests if bulk API fails
        try {
          const maintenanceMap: {[cellId: number]: any} = {};
          
          for (let i = 0; i < cells.length; i++) {
            const cell = cells[i];
            try {
              // Add small delay between requests to avoid rate limiting
              if (i > 0) {
                await new Promise(resolve => setTimeout(resolve, 200));
              }
              
              const response = await apiService.get(`/maintenance/cell/${cell.id}`) as any;
              if (response.success && response.data.length > 0) {
                // Find active maintenance (in_progress or pending)
                const activeMaintenance = response.data.find((req: any) => 
                  req.status === 'in_progress' || req.status === 'pending'
                );
                if (activeMaintenance) {
                  maintenanceMap[cell.id] = activeMaintenance;
                }
              }
            } catch (error) {
              // Ignore errors for individual cells
              console.log(`No maintenance data for cell ${cell.id}`);
            }
          }
          
          setMaintenanceData(maintenanceMap);
        } catch (fallbackError) {
          console.error('Fallback maintenance loading also failed:', fallbackError);
        }
      } finally {
        setLoadingMaintenance(false);
      }
    };

    // Debounce the API calls
    timeoutId = setTimeout(() => {
      loadMaintenanceData();
    }, 500);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [cells.length]); // Only depend on cells.length, not the entire cells array

  // Listen for maintenance updates from other components
  useEffect(() => {
    const handleMaintenanceUpdate = (event: CustomEvent) => {
      // Debug logs removed for cleaner console
      const { cellId, maintenanceData: updatedMaintenance } = event.detail;
      if (cellId && updatedMaintenance) {
        // Debug logs removed for cleaner console
        setMaintenanceData(prev => ({
          ...prev,
          [cellId]: updatedMaintenance
        }));
      }
    };

    // Listen for custom events
    window.addEventListener('maintenanceUpdated', handleMaintenanceUpdate as EventListener);
    
    return () => {
      window.removeEventListener('maintenanceUpdated', handleMaintenanceUpdate as EventListener);
    };
  }, []);

  // Get color based on capacity - Updated logic
  const getCellColor = (capacity: number) => {
    if (capacity === 0) return 'bg-gray-100';           // Trống (0%)
    if (capacity < 40) return 'bg-green-100';          // Còn trống nhiều (<40%)
    if (capacity >= 40 && capacity <= 69) return 'bg-blue-100';    // Trung bình (40-69%)
    if (capacity >= 70 && capacity <= 80) return 'bg-yellow-100';   // Gần đầy (70-80%)
    if (capacity > 80 && capacity < 100) return 'bg-orange-100';   // Đầy (>80%)
    if (capacity === 100) return 'bg-red-100';         // Cảnh báo (100%)
    return 'bg-gray-100';
  };
  const getCellBorderColor = (capacity: number) => {
    if (capacity === 0) return 'border-gray-200';      // Trống
    if (capacity < 40) return 'border-green-300';       // Còn trống nhiều
    if (capacity >= 40 && capacity <= 69) return 'border-blue-300';    // Trung bình
    if (capacity >= 70 && capacity <= 80) return 'border-yellow-300';   // Gần đầy
    if (capacity > 80 && capacity < 100) return 'border-orange-300';   // Đầy
    if (capacity === 100) return 'border-red-300';     // Cảnh báo
    return 'border-gray-200';
  };
  const getCellTextColor = (capacity: number) => {
    if (capacity === 0) return 'text-gray-500';         // Trống
    if (capacity < 40) return 'text-green-800';          // Còn trống nhiều
    if (capacity >= 40 && capacity <= 69) return 'text-blue-800';     // Trung bình
    if (capacity >= 70 && capacity <= 80) return 'text-yellow-800';  // Gần đầy
    if (capacity > 80 && capacity < 100) return 'text-orange-800';    // Đầy
    if (capacity === 100) return 'text-red-800';        // Cảnh báo
    return 'text-gray-500';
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
    rows,
    columns
  } = getGridDimensions();
  
  // Create a 2D array to properly position cells
  const createGridArray = () => {
    const grid = Array(rows).fill(null).map(() => Array(columns).fill(null));
    cells.forEach(cell => {
      if (cell.position && cell.position.x < columns && cell.position.y < rows) {
        grid[cell.position.y][cell.position.x] = cell;
      }
    });
    return grid;
  };
  
  const gridArray = createGridArray();
  
  return <div className="overflow-auto max-h-[85vh] p-2">
      <div className="grid gap-1" style={{
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        width: '100%',
        height: '100%',
        minHeight: '500px'
      }}>
      {gridArray.map((row, rowIndex) => 
        row.map((cell, colIndex) => {
          if (!cell) {
            // Empty cell - create a mock cell for interaction
            // Use a negative ID to indicate this is a virtual empty cell
            const emptyCell = {
              id: -(rowIndex * 1000 + colIndex), // Negative ID for empty cells
              code: `${String.fromCharCode(65 + rowIndex)}${(colIndex + 1).toString().padStart(2, '0')}`,
              capacity: 0,
              product: null,
              currentAmount: 0,
              maxCapacity: 1000,
              position: { x: colIndex, y: rowIndex }
            };
            
            return <div key={`empty-${rowIndex}-${colIndex}`} onClick={() => onCellClick(emptyCell)} className="bg-gray-50 border border-dashed border-gray-300 rounded-md p-2 cursor-pointer hover:shadow-sm transition-all duration-200 hover:bg-gray-100 flex flex-col justify-center items-center aspect-square">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-700 text-sm">{emptyCell.code}</span>
              </div>
              <div className="mt-2 flex flex-col items-center justify-center h-16">
                <span className="text-xs text-gray-400">Trống</span>
              </div>
            </div>;
          }
          
          const activeMaintenance = maintenanceData[cell.id];
          
          return <div key={cell.id} onClick={() => onCellClick(cell)} className={`${getCellColor(cell.capacity)} ${getCellBorderColor(cell.capacity)} rounded-lg border-2 p-3 cursor-pointer hover:shadow-md transition-all duration-300 relative overflow-hidden min-h-[100px] ${activeMaintenance ? 'ring-2 ring-amber-400 ring-opacity-50 animate-pulse' : ''}`}>
              {/* Maintenance Warning Overlay */}
              <MaintenanceWarningOverlay
                isVisible={!!activeMaintenance}
                maintenanceTitle={activeMaintenance?.title}
                progress={activeMaintenance?.progress || 0}
                onClick={() => onCellClick(cell)}
              />
              
              {/* Cell Content - Only show when not under maintenance */}
              {!activeMaintenance && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-700 text-sm">{cell.code}</span>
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
                </>
              )}
            </div>;
        })
      )}
      </div>
    </div>;
};
export default WarehouseGrid;