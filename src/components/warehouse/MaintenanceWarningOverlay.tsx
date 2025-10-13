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
      className="absolute inset-0 bg-gradient-to-br from-amber-100 to-orange-100 border-2 border-amber-400 rounded-lg flex flex-col items-center justify-center z-10 cursor-pointer hover:bg-gradient-to-br hover:from-amber-200 hover:to-orange-200 transition-all duration-300 shadow-lg"
      onClick={onClick}
    >
      {/* Blinking warning background */}
      <div className="absolute inset-0 bg-amber-200 opacity-20 animate-pulse rounded-lg"></div>
      
      <div className="relative z-10 flex flex-col items-center">
        <div className="flex items-center space-x-2 mb-2">
          <div className="animate-bounce bg-amber-500 w-4 h-4 rounded-full shadow-md"></div>
          <AlertTriangleIcon className="h-6 w-6 text-amber-600 animate-pulse" />
        </div>
        <div className="text-center">
          <p className="text-amber-800 font-bold text-sm mb-1 animate-pulse">⚠️ BẢO TRÌ</p>
          <p className="text-amber-700 text-xs mb-1 font-medium">{maintenanceTitle}</p>
          <p className="text-amber-600 text-xs">Tiến độ: {progress}%</p>
        </div>
        <div className="mt-2 w-20 h-1.5 bg-amber-200 rounded-full overflow-hidden shadow-inner">
          <div 
            className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        {/* Blinking dots indicator */}
        <div className="flex space-x-1 mt-2">
          <div className="w-1 h-1 bg-amber-500 rounded-full animate-ping"></div>
          <div className="w-1 h-1 bg-amber-500 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-1 h-1 bg-amber-500 rounded-full animate-ping" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceWarningOverlay;
