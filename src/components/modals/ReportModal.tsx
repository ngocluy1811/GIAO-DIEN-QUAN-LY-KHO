import React, { useState } from 'react';
import { XIcon, FileTextIcon, BarChart3Icon } from 'lucide-react';
type ReportModalProps = {
  onClose: () => void;
};
const ReportModal: React.FC<ReportModalProps> = ({
  onClose
}) => {
  const [reportType, setReportType] = useState('');
  const [timeRange, setTimeRange] = useState('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [formats, setFormats] = useState({
    pdf: true,
    excel: false,
    csv: false
  });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Process report generation
    console.log('Report requested', {
      reportType,
      timeRange,
      startDate,
      endDate,
      formats
    });
    onClose();
  };
  const handleFormatChange = (format: string) => {
    setFormats({
      ...formats,
      [format]: !formats[format as keyof typeof formats]
    });
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="bg-blue-600 p-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <span className="text-2xl mr-2">📊</span>
            Hệ Thống Báo Cáo
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Loại báo cáo
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={reportType} onChange={e => setReportType(e.target.value)} required>
                <option value="">Chọn loại báo cáo</option>
                <option value="inventory">Tồn kho</option>
                <option value="inout">Xuất nhập</option>
                <option value="production">Sản xuất</option>
                <option value="maintenance">Bảo trì</option>
                <option value="finance">Tài chính</option>
                <option value="performance">Hiệu suất</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khoảng thời gian
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={timeRange} onChange={e => setTimeRange(e.target.value)} required>
                <option value="today">Hôm nay</option>
                <option value="week">Tuần</option>
                <option value="month">Tháng</option>
                <option value="quarter">Quý</option>
                <option value="year">Năm</option>
                <option value="custom">Tùy chỉnh</option>
              </select>
            </div>
            {timeRange === 'custom' && <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Từ ngày
                  </label>
                  <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={startDate} onChange={e => setStartDate(e.target.value)} required={timeRange === 'custom'} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Đến ngày
                  </label>
                  <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={endDate} onChange={e => setEndDate(e.target.value)} required={timeRange === 'custom'} />
                </div>
              </div>}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Định dạng xuất
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input type="checkbox" className="h-4 w-4 text-blue-600" checked={formats.pdf} onChange={() => handleFormatChange('pdf')} />
                  <span className="ml-2 text-sm text-gray-700">PDF</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="h-4 w-4 text-blue-600" checked={formats.excel} onChange={() => handleFormatChange('excel')} />
                  <span className="ml-2 text-sm text-gray-700">Excel</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="h-4 w-4 text-blue-600" checked={formats.csv} onChange={() => handleFormatChange('csv')} />
                  <span className="ml-2 text-sm text-gray-700">CSV</span>
                </label>
              </div>
            </div>
            <div className="bg-blue-50 p-4 rounded-md mb-6">
              <h3 className="font-medium text-blue-800 mb-2 flex items-center">
                <BarChart3Icon className="h-4 w-4 mr-1" />
                Tính năng báo cáo
              </h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li className="flex items-center">
                  <span className="mr-2">•</span>
                  Biểu đồ trực quan
                </li>
                <li className="flex items-center">
                  <span className="mr-2">•</span>
                  Xuất file đa định dạng
                </li>
                <li className="flex items-center">
                  <span className="mr-2">•</span>
                  Lập lịch gửi báo cáo tự động
                </li>
                <li className="flex items-center">
                  <span className="mr-2">•</span>
                  So sánh dữ liệu với kỳ trước
                </li>
              </ul>
            </div>
            <div className="flex space-x-3">
              <button type="button" className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center">
                <FileTextIcon className="h-4 w-4 mr-2" />
                Xem trước
              </button>
              <button type="button" className="flex-1 bg-indigo-100 text-indigo-700 py-2 px-4 rounded-md hover:bg-indigo-200 transition-colors">
                Lập lịch gửi
              </button>
            </div>
            <button type="submit" className="w-full mt-3 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">
              Tạo và tải báo cáo
            </button>
          </form>
        </div>
      </div>
    </div>;
};
export default ReportModal;