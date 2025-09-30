import React, { useState, useEffect } from 'react';
import { RotateCcwIcon, ZoomInIcon, ZoomOutIcon, EyeIcon, EyeOffIcon, SettingsIcon, MaximizeIcon, MinimizeIcon } from 'lucide-react';

interface Warehouse3DPreviewProps {
  currentRows: number;
  currentColumns: number;
  newRows: number;
  newColumns: number;
  onGridChange?: (rows: number, columns: number) => void;
  isEditable?: boolean;
  realCells?: Array<{
    id: number;
    code: string;
    row: number;
    column: number;
    product?: string;
    capacity?: number;
    status?: string;
    currentAmount?: number;
    maxCapacity?: number;
  }>;
}

interface Cell3D {
  id: string;
  row: number;
  col: number;
  code: string;
  isActive: boolean;
  isNew: boolean;
  isRemoved: boolean;
  hasData: boolean;
  height: number;
  realData?: {
    id: number;
    row: number;
    column: number;
    cellCode: string;
    cellType: string;
    maxCapacity: number;
    currentAmount: number;
    productName?: string;
    batchNumber?: string;
    status: string;
    lastMoved?: string;
    clusterName: string;
  };
}

const Warehouse3DPreview: React.FC<Warehouse3DPreviewProps> = ({
  currentRows,
  currentColumns,
  newRows,
  newColumns,
  onGridChange,
  isEditable = false,
  realCells = []
}) => {
  const [cells, setCells] = useState<Cell3D[]>([]);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState({ x: -20, y: 0, z: 0 });
  const [showSettings, setShowSettings] = useState(false);
  const [showRemovedCells, setShowRemovedCells] = useState(true);
  const [showNewCells, setShowNewCells] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Handle fullscreen toggle
  const toggleFullscreen = () => {
    if (!isFullscreen) {
      // Enter fullscreen
      setIsFullscreen(true);
      document.body.style.overflow = 'hidden'; // Prevent body scroll
    } else {
      // Exit fullscreen
      setIsFullscreen(false);
      document.body.style.overflow = 'unset'; // Restore body scroll
    }
  };

  // Handle ESC key to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isFullscreen) {
        toggleFullscreen();
      }
    };

    if (isFullscreen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  // Handle wheel event with passive: false
  useEffect(() => {
    const handleWheelEvent = (e: Event) => {
      const wheelEvent = e as WheelEvent;
      wheelEvent.preventDefault();
      wheelEvent.stopPropagation();
      const delta = wheelEvent.deltaY > 0 ? -0.1 : 0.1;
      setZoom(prev => Math.max(0.3, Math.min(3, prev + delta)));
    };

    const container = document.querySelector('.warehouse-3d-container');
    if (container) {
      container.addEventListener('wheel', handleWheelEvent, { passive: false });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheelEvent);
      }
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  // Generate cells based on current and new dimensions with real data
  useEffect(() => {
    console.log('🔍 Real cells data:', realCells);
    console.log('📐 Current dimensions:', { currentRows, currentColumns, newRows, newColumns });
    
    const newCells: Cell3D[] = [];
    
    // Create cells for the maximum dimensions
    const maxRows = Math.max(currentRows, newRows);
    const maxCols = Math.max(currentColumns, newColumns);
    
    for (let row = 1; row <= maxRows; row++) {
      for (let col = 1; col <= maxCols; col++) {
        const code = `${String.fromCharCode(65 + row - 1)}${col.toString().padStart(2, '0')}`;
        const isInCurrent = row <= currentRows && col <= currentColumns;
        const isInNew = row <= newRows && col <= newColumns;
        
        // Find real data for this cell
        const realCell = realCells.find(cell => 
          cell.row === row && cell.column === col
        );
        
        console.log(`🔍 Cell ${row}-${col}:`, realCell ? 'Found' : 'Not found');
        
        let cellType: 'active' | 'new' | 'removed' | 'inactive' = 'inactive';
        if (isInCurrent && isInNew) {
          cellType = 'active';
        } else if (!isInCurrent && isInNew) {
          cellType = 'new';
        } else if (isInCurrent && !isInNew) {
          cellType = 'removed';
        }
        
        newCells.push({
          id: `${row}-${col}`,
          row,
          col,
          code: realCell?.code || code,
          isActive: isInNew,
          isNew: !isInCurrent && isInNew,
          isRemoved: isInCurrent && !isInNew,
          hasData: realCell ? (realCell.currentAmount || 0) > 0 : false,
          height: cellType === 'new' ? 0.8 : cellType === 'removed' ? 0.3 : 1.0,
          // Store real data for display
          realData: realCell ? {
            id: realCell.id,
            row: realCell.row,
            column: realCell.column,
            cellCode: realCell.code,
            cellType: 'cell',
            maxCapacity: realCell.maxCapacity || 1000,
            currentAmount: realCell.currentAmount || 0,
            productName: realCell.product,
            batchNumber: undefined,
            status: realCell.status || 'empty',
            lastMoved: undefined,
            clusterName: 'Default'
          } : undefined
        });
      }
    }
    
    setCells(newCells);
  }, [currentRows, currentColumns, newRows, newColumns, realCells]);

  const handleCellClick = (cell: Cell3D) => {
    if (!isEditable || !onGridChange) return;
    
    // Toggle cell active state
    const newCells = cells.map(c => 
      c.id === cell.id ? { ...c, isActive: !c.isActive } : c
    );
    setCells(newCells);
    
    // Calculate new dimensions based on active cells
    const activeCells = newCells.filter(c => c.isActive);
    if (activeCells.length > 0) {
      const maxRow = Math.max(...activeCells.map(c => c.row));
      const maxCol = Math.max(...activeCells.map(c => c.col));
      onGridChange(maxRow, maxCol);
    }
  };

  const resetView = () => {
    setZoom(1);
    setRotation({ x: -20, y: 0, z: 0 });
  };

  // Mouse event handlers for 3D rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    if (viewMode === '3d') {
      setIsDragging(true);
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && viewMode === '3d') {
      const deltaX = e.clientX - lastMousePos.x;
      const deltaY = e.clientY - lastMousePos.y;
      
      setRotation(prev => ({
        x: Math.max(-90, Math.min(90, prev.x - deltaY * 0.5)),
        y: prev.y + deltaX * 0.5,
        z: prev.z
      }));
      
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };


  const getCellColor = (cell: Cell3D) => {
    if (!cell.isActive) return '#f9fafb';
    if (cell.isNew) return '#d1fae5';
    if (cell.isRemoved) return '#fee2e2';
    if (cell.hasData) return '#dbeafe';
    return '#f3f4f6';
  };

  const getCellBorderColor = (cell: Cell3D) => {
    if (!cell.isActive) return '#d1d5db';
    if (cell.isNew) return '#10b981';
    if (cell.isRemoved) return '#ef4444';
    if (cell.hasData) return '#3b82f6';
    return '#e5e7eb';
  };

  const visibleCells = cells.filter(cell => {
    if (!cell.isActive && !showRemovedCells) return false;
    if (cell.isNew && !showNewCells) return false;
    return true;
  });

  return (
    <div 
      className={`${isFullscreen ? 'fixed inset-0 z-50 w-full h-full bg-gray-100' : 'w-full h-[500px] bg-gray-100 rounded-lg'} overflow-hidden relative`}
      style={isFullscreen ? { 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0, 
        width: '100vw', 
        height: '100vh',
        zIndex: 9999
      } : {}}
    >
      {/* Controls */}
      <div className="absolute top-2 left-2 z-10 flex space-x-3">
        <button
          onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
          className="p-3 bg-white rounded-md shadow-sm hover:bg-gray-50"
          title={viewMode === '3d' ? 'Chế độ 2D' : 'Chế độ 3D'}
        >
          {viewMode === '3d' ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
        </button>
        
        <button
          onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
          className="p-3 bg-white rounded-md shadow-sm hover:bg-gray-50"
          title="Thu nhỏ"
        >
          <ZoomOutIcon className="h-5 w-5" />
        </button>
        
        <button
          onClick={() => setZoom(Math.min(2, zoom + 0.1))}
          className="p-3 bg-white rounded-md shadow-sm hover:bg-gray-50"
          title="Phóng to"
        >
          <ZoomInIcon className="h-5 w-5" />
        </button>
        
        <button
          onClick={resetView}
          className="p-3 bg-white rounded-md shadow-sm hover:bg-gray-50"
          title="Đặt lại"
        >
          <RotateCcwIcon className="h-5 w-5" />
        </button>
        
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-3 bg-white rounded-md shadow-sm hover:bg-gray-50"
          title="Cài đặt"
        >
          <SettingsIcon className="h-5 w-5" />
        </button>
        
        <button
          onClick={toggleFullscreen}
          className="p-3 bg-white rounded-md shadow-sm hover:bg-gray-50"
          title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
        >
          {isFullscreen ? <MinimizeIcon className="h-5 w-5" /> : <MaximizeIcon className="h-5 w-5" />}
        </button>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-2 right-2 z-10 bg-white rounded-md shadow-lg p-5 min-w-56">
          <h4 className="font-medium mb-4 text-base">Cài đặt hiển thị</h4>
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showRemovedCells}
                onChange={(e) => setShowRemovedCells(e.target.checked)}
                className="mr-3 w-4 h-4"
              />
              <span className="text-base">Hiện ô bị xóa</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showNewCells}
                onChange={(e) => setShowNewCells(e.target.checked)}
                className="mr-3 w-4 h-4"
              />
              <span className="text-base">Hiện ô mới</span>
            </label>
          </div>
        </div>
      )}

      {/* 3D Grid Container */}
      <div 
        className={`warehouse-3d-container w-full ${isFullscreen ? 'h-full' : 'h-full'} flex items-center justify-center cursor-grab active:cursor-grabbing`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={isFullscreen ? { height: '100vh' } : {}}
      >
        <div
          className="relative"
          style={{
            transform: `scale(${zoom}) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) rotateZ(${rotation.z}deg)`,
            transformStyle: 'preserve-3d',
            transition: isDragging ? 'none' : 'transform 0.3s ease'
          }}
        >
          {/* Grid */}
          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${Math.max(currentColumns, newColumns)}, 1fr)`,
              gridTemplateRows: `repeat(${Math.max(currentRows, newRows)}, 1fr)`,
              width: `${Math.max(currentColumns, newColumns) * 100}px`,
              height: `${Math.max(currentRows, newRows) * 100}px`
            }}
          >
            {visibleCells.map((cell) => (
              <div
                key={cell.id}
                onClick={() => handleCellClick(cell)}
                className={`
                  relative rounded border-2 cursor-pointer transition-all duration-200
                  ${isEditable ? 'hover:shadow-lg hover:scale-105' : ''}
                  ${cell.isActive ? 'opacity-100' : 'opacity-50'}
                `}
                style={{
                  backgroundColor: getCellColor(cell),
                  borderColor: getCellBorderColor(cell),
                  height: viewMode === '3d' ? `${cell.height * 100}px` : '100px',
                  transform: viewMode === '3d' ? `translateZ(${cell.height * 50}px)` : 'none',
                  boxShadow: viewMode === '3d' ? `0 ${cell.height * 25}px ${cell.height * 50}px rgba(0,0,0,0.3)` : 'none'
                }}
              >
                {/* Cell Code */}
                <div className="absolute top-3 left-3 text-lg font-bold text-gray-800">
                  {cell.code}
                </div>
                
                {/* Status Indicator */}
                <div className="absolute top-3 right-3">
                  {cell.isNew && (
                    <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center" title="Ô mới">
                      <span className="text-white text-xs">+</span>
                    </div>
                  )}
                  {cell.isRemoved && (
                    <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center" title="Ô bị xóa">
                      <span className="text-white text-xs">-</span>
                    </div>
                  )}
                  {cell.hasData && (
                    <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center" title="Có hàng">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </div>
                
                {/* Main Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-2">
                  {cell.hasData && cell.realData ? (
                    <div className="text-center">
                      <div className="text-sm font-semibold text-blue-800 mb-1">
                        {cell.realData.productName || 'Có hàng'}
                      </div>
                      <div className="text-xs text-blue-600">
                        {cell.realData.status}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {Math.round((cell.realData.currentAmount / cell.realData.maxCapacity) * 100)}%
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="text-sm font-semibold text-gray-500 mb-1">
                        Trống
                      </div>
                      <div className="text-xs text-gray-400">
                        Sẵn sàng
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        0%
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Bottom Status Bar */}
                <div className="absolute bottom-2 left-2 right-2">
                  {cell.hasData ? (
                    <div className="h-2 bg-blue-400 rounded-full"></div>
                  ) : (
                    <div className="h-2 bg-gray-300 rounded-full"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-2 left-2 bg-white rounded-lg shadow-lg p-4 text-sm border">
        <div className="font-semibold text-gray-800 mb-2">Chú thích:</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center">
            <div className="w-5 h-5 bg-gray-300 rounded mr-3 border-2 border-gray-400"></div>
            <span className="text-gray-700">Trống</span>
          </div>
          <div className="flex items-center">
            <div className="w-5 h-5 bg-blue-200 rounded mr-3 border-2 border-blue-500"></div>
            <span className="text-gray-700">Có hàng</span>
          </div>
          <div className="flex items-center">
            <div className="w-5 h-5 bg-green-200 rounded mr-3 border-2 border-green-500"></div>
            <span className="text-gray-700">Ô mới</span>
          </div>
          <div className="flex items-center">
            <div className="w-5 h-5 bg-red-200 rounded mr-3 border-2 border-red-500"></div>
            <span className="text-gray-700">Ô bị xóa</span>
          </div>
        </div>
      </div>

      {/* Info Panel */}
      <div className="absolute bottom-2 right-2 bg-white rounded-lg shadow-lg p-4 text-sm border">
        <div className="text-center">
          <div className="font-semibold text-gray-800 mb-2">Thông tin kho</div>
          <div className="space-y-2">
            <div>
              <div className="font-medium text-blue-600">Hiện tại</div>
              <div className="text-gray-600">{currentRows} × {currentColumns}</div>
            </div>
            <div>
              <div className="font-medium text-green-600">Mới</div>
              <div className="text-gray-600">{newRows} × {newColumns}</div>
            </div>
            <div className="pt-2 border-t">
              <div className="text-xs text-gray-500">
                Tổng: {newRows * newColumns} ô
              </div>
            </div>
            {isEditable && (
              <div className="text-blue-600 mt-2 text-xs">
                Click ô để tùy chỉnh
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-sm px-4 py-2 rounded-md">
        {viewMode === '3d' ? (
          <div className="text-center">
            <div>Kéo chuột để xoay • Cuộn để zoom • Click ô để tùy chỉnh</div>
            {isFullscreen && <div className="text-xs mt-1">Nhấn ESC để thoát toàn màn hình</div>}
          </div>
        ) : (
          <div className="text-center">
            <div>Click ô để tùy chỉnh kích thước</div>
            {isFullscreen && <div className="text-xs mt-1">Nhấn ESC để thoát toàn màn hình</div>}
          </div>
        )}
      </div>
    </div>
  );
};

export default Warehouse3DPreview;
