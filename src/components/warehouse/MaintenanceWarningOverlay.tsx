import React from 'react';
import { WrenchIcon, AlertTriangleIcon } from 'lucide-react';

interface MaintenanceWarningOverlayProps {
  isVisible: boolean;
  maintenanceTitle?: string;
  progress?: number;
  onClick?: () => void;
}

const MaintenanceWarningOverlay: React.FC<MaintenanceWarningOverlayProps> = ({
  isVisible,
  maintenanceTitle = "Đang bảo trì",
  progress = 0,
  onClick
}) => {
  if (!isVisible) return null;

  return (
    <div 
      className="absolute inset-0 bg-amber-100 border-2 border-amber-400 rounded-lg flex flex-col items-center justify-center z-10 cursor-pointer hover:bg-amber-200 transition-colors"
      onClick={onClick}
    >
      <div className="flex items-center space-x-2 mb-2">
        <div className="animate-pulse bg-amber-500 w-4 h-4 rounded-full"></div>
        <AlertTriangleIcon className="h-6 w-6 text-amber-600" />
      </div>
      <div className="text-center">
        <p className="text-amber-800 font-bold text-sm mb-1">⚠️ BẢO TRÌ</p>
        <p className="text-amber-700 text-xs mb-1">{maintenanceTitle}</p>
        <p className="text-amber-600 text-xs">Tiến độ: {progress}%</p>
      </div>
      <div className="mt-2 w-16 h-1 bg-amber-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-amber-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
};

export default MaintenanceWarningOverlay;
