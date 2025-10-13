import React, { useState, useEffect } from 'react';
import { EnvironmentInfo } from '../../services/WarehouseCellService';

interface EnvironmentInfoFormProps {
  initialData?: EnvironmentInfo;
  onSave: (data: EnvironmentInfo) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const EnvironmentInfoForm: React.FC<EnvironmentInfoFormProps> = ({
  initialData,
  onSave,
  onCancel,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<EnvironmentInfo>({
    temperature: '',
    humidity: '',
    ventilation: '',
    sensorStatus: '',
    electronicScale: '',
    dimensions: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleInputChange = (field: keyof EnvironmentInfo, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate temperature
    if (formData.temperature && formData.temperature.length > 50) {
      newErrors.temperature = 'Nhiệt độ không được vượt quá 50 ký tự';
    }

    // Validate humidity
    if (formData.humidity && formData.humidity.length > 50) {
      newErrors.humidity = 'Độ ẩm không được vượt quá 50 ký tự';
    }

    // Validate ventilation
    if (formData.ventilation && formData.ventilation.length > 50) {
      newErrors.ventilation = 'Thông gió không được vượt quá 50 ký tự';
    }

    // Validate sensor status
    if (formData.sensorStatus && formData.sensorStatus.length > 50) {
      newErrors.sensorStatus = 'Trạng thái cảm biến không được vượt quá 50 ký tự';
    }

    // Validate electronic scale
    if (formData.electronicScale && formData.electronicScale.length > 50) {
      newErrors.electronicScale = 'Cân điện tử không được vượt quá 50 ký tự';
    }

    // Validate dimensions
    if (formData.dimensions && formData.dimensions.length > 100) {
      newErrors.dimensions = 'Kích thước không được vượt quá 100 ký tự';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSave(formData);
    } catch (error) {
      console.error('Error saving environment info:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Temperature */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nhiệt độ
          </label>
          <input
            type="text"
            value={formData.temperature || ''}
            onChange={(e) => handleInputChange('temperature', e.target.value)}
            placeholder="Ví dụ: 25°C, 20-30°C"
            maxLength={50}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.temperature ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.temperature && (
            <p className="text-red-500 text-xs mt-1">{errors.temperature}</p>
          )}
          <p className="text-gray-500 text-xs mt-1">
            {formData.temperature?.length || 0}/50 ký tự
          </p>
        </div>

        {/* Humidity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Độ ẩm
          </label>
          <input
            type="text"
            value={formData.humidity || ''}
            onChange={(e) => handleInputChange('humidity', e.target.value)}
            placeholder="Ví dụ: 60%, 50-70%"
            maxLength={50}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.humidity ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.humidity && (
            <p className="text-red-500 text-xs mt-1">{errors.humidity}</p>
          )}
          <p className="text-gray-500 text-xs mt-1">
            {formData.humidity?.length || 0}/50 ký tự
          </p>
        </div>

        {/* Ventilation */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Thông gió
          </label>
          <select
            value={formData.ventilation || ''}
            onChange={(e) => handleInputChange('ventilation', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.ventilation ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Chọn trạng thái thông gió</option>
            <option value="Tốt">Tốt</option>
            <option value="Trung bình">Trung bình</option>
            <option value="Kém">Kém</option>
            <option value="Không có">Không có</option>
          </select>
          {errors.ventilation && (
            <p className="text-red-500 text-xs mt-1">{errors.ventilation}</p>
          )}
        </div>

        {/* Sensor Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Trạng thái cảm biến
          </label>
          <select
            value={formData.sensorStatus || ''}
            onChange={(e) => handleInputChange('sensorStatus', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.sensorStatus ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Chọn trạng thái cảm biến</option>
            <option value="Hoạt động">Hoạt động</option>
            <option value="Bảo trì">Bảo trì</option>
            <option value="Lỗi">Lỗi</option>
            <option value="Không có">Không có</option>
          </select>
          {errors.sensorStatus && (
            <p className="text-red-500 text-xs mt-1">{errors.sensorStatus}</p>
          )}
        </div>

        {/* Electronic Scale */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cân điện tử
          </label>
          <select
            value={formData.electronicScale || ''}
            onChange={(e) => handleInputChange('electronicScale', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.electronicScale ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Chọn trạng thái cân điện tử</option>
            <option value="Có">Có</option>
            <option value="Không">Không</option>
            <option value="Bảo trì">Bảo trì</option>
            <option value="Lỗi">Lỗi</option>
          </select>
          {errors.electronicScale && (
            <p className="text-red-500 text-xs mt-1">{errors.electronicScale}</p>
          )}
        </div>

        {/* Dimensions */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kích thước
          </label>
          <input
            type="text"
            value={formData.dimensions || ''}
            onChange={(e) => handleInputChange('dimensions', e.target.value)}
            placeholder="Ví dụ: 2x2x3m, 1.5x1.5x2.5m"
            maxLength={100}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.dimensions ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.dimensions && (
            <p className="text-red-500 text-xs mt-1">{errors.dimensions}</p>
          )}
          <p className="text-gray-500 text-xs mt-1">
            {formData.dimensions?.length || 0}/100 ký tự
          </p>
        </div>
      </div>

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
          {isLoading ? 'Đang lưu...' : 'Lưu thông tin'}
        </button>
      </div>
    </form>
  );
};

export default EnvironmentInfoForm;
