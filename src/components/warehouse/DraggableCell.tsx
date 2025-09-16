import React, { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
type DraggableCellProps = {
  cell: any;
  backgroundColor: string;
  interactionMode: 'view' | 'drag' | 'path' | 'cluster' | 'select';
  onMove: (id: number, position: {
    x: number;
    y: number;
  }) => void;
  onTypeChange: (id: number) => void;
  onClusterAssign: (id: number) => void;
  onRestoreCell: (id: number) => void;
  originalCellType: string;
  clusters: any[];
  className?: string;
  capacityDisplay?: string;
};
const DraggableCell: React.FC<DraggableCellProps> = ({
  cell,
  backgroundColor,
  interactionMode,
  onMove,
  onTypeChange,
  onClusterAssign,
  onRestoreCell,
  originalCellType,
  clusters,
  className = '',
  capacityDisplay = ''
}) => {
  const ref = useRef<HTMLDivElement>(null);
  // Enhanced drag functionality with improved visual feedback
  const [{
    isDragging
  }, drag] = useDrag(() => ({
    type: 'cell',
    item: {
      id: cell.id,
      code: cell.code,
      position: cell.position
    },
    canDrag: interactionMode === 'drag',
    collect: monitor => ({
      isDragging: !!monitor.isDragging()
    }),
    end: (item, monitor) => {
      if (!monitor.didDrop()) {
        // Handle case when drag was cancelled
        console.log('Drag cancelled');
      }
    }
  }));
  // Enhanced drop functionality with better feedback
  const [{
    isOver,
    canDrop
  }, drop] = useDrop(() => ({
    accept: 'cell',
    drop: (item: {
      id: number;
      position: {
        x: number;
        y: number;
      };
    }) => {
      if (interactionMode === 'drag') {
        console.log(`Dropping cell ${item.id} onto position (${cell.position.x}, ${cell.position.y})`);
        onMove(item.id, cell.position);
        return {
          moved: true
        };
      }
    },
    canDrop: () => interactionMode === 'drag',
    collect: monitor => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop()
    })
  }));
  // Connect drag and drop
  drag(drop(ref));
  // Get cluster color if cell belongs to a cluster
  const getClusterColor = () => {
    if (cell.clusterId) {
      const cluster = clusters.find(c => c.id === cell.clusterId);
      return cluster ? cluster.color : undefined;
    }
    return undefined;
  };
  // Handle click based on interaction mode
  const handleClick = () => {
    if (interactionMode === 'path') {
      onTypeChange(cell.id);
    } else if (interactionMode === 'cluster') {
      onClusterAssign(cell.id);
    }
  };
  // Handle right click to restore original cell type
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (cell.type !== originalCellType) {
      onRestoreCell(cell.id);
    }
  };
  // Get cell opacity based on drag state
  const opacity = isDragging ? 0.4 : 1;
  // Get cell border color based on hover and cluster
  const getBorderStyle = () => {
    if (isOver && canDrop && interactionMode === 'drag') {
      return '3px dashed #4f46e5';
    }
    const clusterColor = getClusterColor();
    if (clusterColor) {
      return `3px solid ${clusterColor}`;
    }
    return '1px solid #e5e7eb';
  };
  // Get background style based on cell type and status
  const getBackgroundStyle = () => {
    // If cell is path or empty, use gray colors
    if (cell.type === 'path') return 'bg-gray-300';
    if (cell.type === 'empty') return 'bg-gray-100';
    // If cell belongs to a cluster, use the cluster color as background with transparency
    if (cell.clusterId) {
      const cluster = clusters.find(c => c.id === cell.clusterId);
      if (cluster) {
        return `bg-opacity-20`;
      }
    }
    // For regular cells, use status-based colors
    switch (cell.status) {
      case 'empty':
        return 'bg-gray-100';
      case 'low':
        return 'bg-green-100';
      case 'medium':
        return 'bg-yellow-100';
      case 'high':
        return 'bg-orange-100';
      case 'full':
        return 'bg-red-100';
      default:
        return 'bg-gray-100';
    }
  };
  // Get text color based on cell type
  const getTextColor = () => {
    if (cell.type === 'path') return 'text-gray-500';
    if (cell.type === 'empty') return 'text-gray-400';
    // For regular cells, use status-based text colors
    switch (cell.status) {
      case 'empty':
        return 'text-gray-500';
      case 'low':
        return 'text-green-800';
      case 'medium':
        return 'text-yellow-800';
      case 'high':
        return 'text-orange-800';
      case 'full':
        return 'text-red-800';
      default:
        return 'text-gray-800';
    }
  };
  // Determine if cell type has been changed from original
  const isModified = cell.type !== originalCellType;
  // Get cluster name if cell belongs to a cluster
  const getClusterName = () => {
    if (cell.clusterId) {
      const cluster = clusters.find(c => c.id === cell.clusterId);
      return cluster ? cluster.name : '';
    }
    return '';
  };
  // Get progress bar style based on capacity
  const getProgressBarStyle = () => {
    if (!cell.capacity || cell.type !== 'cell') return null;
    let barColor = 'bg-green-500';
    if (cell.capacity > 90) barColor = 'bg-red-500';else if (cell.capacity > 70) barColor = 'bg-orange-500';else if (cell.capacity > 40) barColor = 'bg-yellow-500';
    return {
      width: `${cell.capacity}%`,
      backgroundColor: barColor.replace('bg-', '').split('-')[0],
      height: '6px',
      borderRadius: '3px'
    };
  };
  // Get custom background color for clustered cells
  const getCustomBackgroundStyle = () => {
    if (cell.clusterId) {
      const cluster = clusters.find(c => c.id === cell.clusterId);
      if (cluster) {
        return {
          backgroundColor: `${cluster.color}22`,
          boxShadow: `inset 0 0 0 2px ${cluster.color}44` // Inner glow effect
        };
      }
    }
    return {};
  };
  // Enhanced visual styles for drag and drop
  const getDragDropStyles = () => {
    if (interactionMode !== 'drag') return {};
    if (isDragging) {
      return {
        boxShadow: '0 0 15px rgba(79, 70, 229, 0.5)',
        transform: 'scale(1.05)',
        zIndex: 100
      };
    }
    if (isOver && canDrop) {
      return {
        boxShadow: '0 0 0 3px #4f46e5',
        transform: 'scale(1.02)',
        backgroundColor: '#f0f0ff'
      };
    }
    return {};
  };
  return <div ref={ref} className={`warehouse-cell ${getBackgroundStyle()} ${getTextColor()} ${className} rounded-lg transition-all duration-200`} style={{
    opacity,
    border: getBorderStyle(),
    cursor: interactionMode === 'drag' ? 'move' : interactionMode === 'path' || interactionMode === 'cluster' ? 'pointer' : 'default',
    ...getCustomBackgroundStyle(),
    ...getDragDropStyles()
  }} onClick={handleClick} onContextMenu={handleContextMenu} data-id={cell.id}>
      <div className="cell-content">
        <div className="warehouse-cell-code">{cell.code}</div>
        {cell.type === 'cell' && capacityDisplay && <>
            <div className={`warehouse-cell-value ${getTextColor()}`}>
              {capacityDisplay}
            </div>
            {cell.capacity > 0 && <div className="w-full mt-2">
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full" style={getProgressBarStyle() || {}}></div>
                </div>
                {cell.product && <div className="mt-2 text-xs text-center text-gray-600 truncate">
                    {cell.product}
                  </div>}
              </div>}
            {cell.capacity === 0 && <div className="mt-2 text-sm text-gray-400">Vị trí trống</div>}
          </>}
        {cell.type === 'path' && <div className="text-base font-medium mt-2">Lối đi</div>}
        {/* Enhanced cluster indicator */}
        {cell.clusterId && <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-2 py-1">
            <div className="flex items-center" title={`Cụm: ${getClusterName()}`}>
              <div className="w-3 h-3 rounded-full" style={{
            backgroundColor: getClusterColor()
          }}></div>
              <span className="ml-1 text-xs font-medium" style={{
            color: getClusterColor()
          }}>
                {getClusterName().substring(0, 10)}
                {getClusterName().length > 10 ? '...' : ''}
              </span>
            </div>
          </div>}
        {isModified && <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-yellow-500" title="Đã thay đổi từ loại ban đầu"></div>}
      </div>
    </div>;
};
export default DraggableCell;