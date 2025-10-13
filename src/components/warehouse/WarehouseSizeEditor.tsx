import React, { useState, useEffect } from 'react';

interface WarehouseSizeEditorProps {
  currentWidth: number;
  currentHeight: number;
  onSizeChange: (width: number, height: number) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  maxSize?: number;
}

const WarehouseSizeEditor: React.FC<WarehouseSizeEditorProps> = ({
  currentWidth,
  currentHeight,
  onSizeChange,
  onCancel,
  isLoading = false,
  maxSize = 50
}) => {
  const [width, setWidth] = useState(currentWidth);
  const [height, setHeight] = useState(currentHeight);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setWidth(currentWidth);
    setHeight(currentHeight);
  }, [currentWidth, currentHeight]);

  const validateInput = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (width <= 0) {
      newErrors.width = 'Chiều rộng phải lớn hơn 0';
    } else if (width > maxSize) {
      newErrors.width = `Chiều rộng không được vượt quá ${maxSize}`;
    }

    if (height <= 0) {
      newErrors.height = 'Chiều cao phải lớn hơn 0';
    } else if (height > maxSize) {
      newErrors.height = `Chiều cao không được vượt quá ${maxSize}`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateInput()) {
      return;
    }

    // Check if size is actually changing
    if (width === currentWidth && height === currentHeight) {
      onCancel();
      return;
    }

    try {
      await onSizeChange(width, height);
    } catch (error) {
      console.error('Error changing warehouse size:', error);
    }
  };

  const handleWidthChange = (value: number) => {
    setWidth(value);
    if (errors.width) {
      setErrors(prev => ({ ...prev, width: '' }));
    }
  };

  const handleHeightChange = (value: number) => {
    setHeight(value);
    if (errors.height) {
      setErrors(prev => ({ ...prev, height: '' }));
    }
  };

  const totalPositions = width * height;
  const currentPositions = currentWidth * currentHeight;
  const positionChange = totalPositions - currentPositions;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Current vs New Size Display */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Thông tin kích thước kho</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Kích thước hiện tại</h4>
            <div className="text-2xl font-bold text-blue-600">
              {currentWidth} × {currentHeight}
            </div>
            <div className="text-sm text-gray-500">
              {currentPositions} vị trí
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Kích thước mới</h4>
            <div className="text-2xl font-bold text-green-600">
              {width} × {height}
            </div>
            <div className="text-sm text-gray-500">
              {totalPositions} vị trí
              {positionChange !== 0 && (
                <span className={`ml-2 ${positionChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ({positionChange > 0 ? '+' : ''}{positionChange})
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Size Input Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chiều rộng (cột)
          </label>
          <input
            type="number"
            min="1"
            max={maxSize}
            value={width}
            onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.width ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={isLoading}
          />
          {errors.width && (
            <p className="text-red-500 text-xs mt-1">{errors.width}</p>
          )}
          <p className="text-gray-500 text-xs mt-1">
            Từ 1 đến {maxSize} cột
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chiều cao (hàng)
          </label>
          <input
            type="number"
            min="1"
            max={maxSize}
            value={height}
            onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.height ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={isLoading}
          />
          {errors.height && (
            <p className="text-red-500 text-xs mt-1">{errors.height}</p>
          )}
          <p className="text-gray-500 text-xs mt-1">
            Từ 1 đến {maxSize} hàng
          </p>
        </div>
      </div>

      {/* Warning for size reduction */}
      {positionChange < 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Cảnh báo: Giảm kích thước kho
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Việc giảm kích thước kho sẽ xóa {Math.abs(positionChange)} vị trí. 
                  Nếu các vị trí này đang chứa hàng, thao tác sẽ bị từ chối.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          disabled={isLoading}
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Đang cập nhật...' : 'Cập nhật kích thước'}
        </button>
      </div>
    </form>
  );
};

export default WarehouseSizeEditor;
