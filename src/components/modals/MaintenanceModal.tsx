import React, { useState } from 'react';
import { XIcon, CalendarIcon } from 'lucide-react';
type MaintenanceModalProps = {
  onClose: () => void;
};
const MaintenanceModal: React.FC<MaintenanceModalProps> = ({
  onClose
}) => {
  const [equipmentType, setEquipmentType] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [maintenanceDate, setMaintenanceDate] = useState('');
  const [duration, setDuration] = useState('');
  const [technician, setTechnician] = useState('');
  const [notes, setNotes] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Process maintenance request
    console.log('Maintenance scheduled', {
      equipmentType,
      equipmentId,
      maintenanceDate,
      duration,
      technician,
      notes
    });
    onClose();
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-indigo-200 rounded-lg shadow-lg w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-orange-500 p-4 flex items-center justify-center">
          <div className="bg-orange-400 p-2 rounded-full">
            <div className="w-8 h-8 flex items-center justify-center">
              <span className="text-xl">🔧</span>
            </div>
          </div>
        </div>
        <div className="p-6">
          <h2 className="text-xl font-bold text-center mb-4 text-gray-800">
            LỊCH BẢO TRÌ THIẾT BỊ
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loại thiết bị:
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={equipmentType} onChange={e => setEquipmentType(e.target.value)} required>
                  <option value="">Chọn thiết bị</option>
                  <option value="Xe nâng">Xe nâng</option>
                  <option value="Băng tải">Băng tải</option>
                  <option value="Máy trộn NPK">Máy trộn NPK</option>
                  <option value="Máy trộn DAP">Máy trộn DAP</option>
                  <option value="Máy trộn Urea">Máy trộn Urea</option>
                  <option value="Máy trộn Complex">Máy trộn Complex</option>
                  <option value="Cảm biến">Cảm biến</option>
                  <option value="Thông gió">Thông gió</option>
                  <option value="Chiếu sáng">Chiếu sáng</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mã thiết bị:
                </label>
                <input type="text" placeholder="Ví dụ: FL-001" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={equipmentId} onChange={e => setEquipmentId(e.target.value)} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày bảo trì:
                </label>
                <div className="relative">
                  <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={maintenanceDate} onChange={e => setMaintenanceDate(e.target.value)} required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Thời gian dự kiến:
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={duration} onChange={e => setDuration(e.target.value)} required>
                  <option value="">Chọn thời gian</option>
                  <option value="1 giờ">1 giờ</option>
                  <option value="2 giờ">2 giờ</option>
                  <option value="4 giờ">4 giờ</option>
                  <option value="Ca 8 giờ">Ca 8 giờ</option>
                  <option value="1 ngày">1 ngày</option>
                  <option value="2 ngày">2 ngày</option>
                </select>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kỹ thuật viên phụ trách:
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={technician} onChange={e => setTechnician(e.target.value)} required>
                <option value="">Chọn kỹ thuật viên</option>
                <option value="Nguyễn Văn A">
                  Nguyễn Văn A (Trưởng kỹ thuật)
                </option>
                <option value="Trần Thị B">
                  Trần Thị B (Kỹ thuật viên cấp cao)
                </option>
                <option value="Lê Thị C">Lê Thị C (Kỹ thuật viên)</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nội dung bảo trì:
              </label>
              <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3} placeholder="Mô tả chi tiết công việc bảo trì cần thực hiện..." value={notes} onChange={e => setNotes(e.target.value)} required></textarea>
            </div>
            <div className="bg-indigo-100 p-3 rounded-md mb-4">
              <h3 className="font-medium text-sm text-indigo-800 mb-1">
                Thông tin:
              </h3>
              <ul className="text-xs text-indigo-700 list-disc pl-5 space-y-1">
                <li>Lập lịch bảo trì định kỳ theo chu kỳ</li>
                <li>Thông báo tự động cho kỹ thuật viên</li>
                <li>Ghi nhận lịch sử bảo trì chi tiết</li>
              </ul>
            </div>
            <div className="flex space-x-3">
              <button type="submit" className="flex-1 bg-orange-500 text-white py-2 px-4 rounded-full hover:bg-orange-600 transition-colors">
                Lập lịch bảo trì
              </button>
              <button type="button" onClick={onClose} className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-full hover:bg-gray-400 transition-colors">
                Hủy bỏ
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>;
};
export default MaintenanceModal;