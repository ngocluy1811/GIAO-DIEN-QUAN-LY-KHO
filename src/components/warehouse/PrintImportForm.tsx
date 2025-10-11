import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/ApiService';

interface PrintImportFormProps {
  order: any;
  onClose: () => void;
}

const PrintImportForm: React.FC<PrintImportFormProps> = ({ order, onClose }) => {
  const [companyInfo, setCompanyInfo] = useState<any>(null);

  useEffect(() => {
    loadCompanyInfo();
  }, []);

  const loadCompanyInfo = async () => {
    try {
      const response = await apiService.get('/company') as any;
      setCompanyInfo(response);
    } catch (error) {
      console.error('Error loading company info:', error);
      // Fallback to default company info
      setCompanyInfo({
        companyName: "CÔNG TY TNHH AQUACHEM",
        taxCode: "AQC",
        phone: "0326302451",
        email: "vongocluy12345@gmail.com",
        address: "Thôn Phú Hà, Xã Mỹ Đức, Huyện Phù Mỹ, Tỉnh Bình Định",
        department: "Quản lý kho"
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('vi-VN');
  };

  const convertNumberToWords = (num: number): string => {
    const ones = ['', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
    const tens = ['', '', 'hai mươi', 'ba mươi', 'bốn mươi', 'năm mươi', 'sáu mươi', 'bảy mươi', 'tám mươi', 'chín mươi'];
    const hundreds = ['', 'một trăm', 'hai trăm', 'ba trăm', 'bốn trăm', 'năm trăm', 'sáu trăm', 'bảy trăm', 'tám trăm', 'chín trăm'];
    
    if (num === 0) return 'không';
    if (num < 10) return ones[num];
    if (num < 100) {
      const ten = Math.floor(num / 10);
      const one = num % 10;
      if (ten === 1) return one === 0 ? 'mười' : `mười ${ones[one]}`;
      return one === 0 ? tens[ten] : `${tens[ten]} ${ones[one]}`;
    }
    if (num < 1000) {
      const hundred = Math.floor(num / 100);
      const remainder = num % 100;
      if (remainder === 0) return hundreds[hundred];
      return `${hundreds[hundred]} ${convertNumberToWords(remainder)}`;
    }
    if (num < 1000000) {
      const thousand = Math.floor(num / 1000);
      const remainder = num % 1000;
      if (remainder === 0) return `${convertNumberToWords(thousand)} nghìn`;
      return `${convertNumberToWords(thousand)} nghìn ${convertNumberToWords(remainder)}`;
    }
    if (num < 1000000000) {
      const million = Math.floor(num / 1000000);
      const remainder = num % 1000000;
      if (remainder === 0) return `${convertNumberToWords(million)} triệu`;
      return `${convertNumberToWords(million)} triệu ${convertNumberToWords(remainder)}`;
    }
    return num.toString();
  };

  // Get order details - handle both Details and details
  const orderDetails = order.Details || order.details || [];
  const totalAmount = orderDetails.reduce((sum: number, detail: any) => sum + (detail.totalPrice || 0), 0);
  const totalAmountInWords = convertNumberToWords(Math.floor(totalAmount / 1000)) + ' nghìn đồng';

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @media print {
            * {
              -webkit-print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
            .print-break-inside-avoid {
              break-inside: avoid !important;
              page-break-inside: avoid !important;
            }
            .print-min-h-screen {
              min-height: 100vh !important;
            }
            .print-p-4 {
              padding: 1rem !important;
            }
            .print-mt-6 {
              margin-top: 1.5rem !important;
            }
            .print-pt-4 {
              padding-top: 1rem !important;
            }
            .print-mb-6 {
              margin-bottom: 1.5rem !important;
            }
            .print-gap-2 {
              gap: 0.5rem !important;
            }
            .signature-section {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              margin-top: 1.5rem !important;
              padding-top: 0.75rem !important;
              border-top: 1px solid #d1d5db !important;
              min-height: 120px !important;
            }
            .signature-grid {
              display: grid !important;
              grid-template-columns: repeat(5, 1fr) !important;
              gap: 1rem !important;
              text-align: center !important;
            }
            .signature-item {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            @page {
              margin: 1cm !important;
              size: A4 !important;
            }
            body {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            /* Hide modal overlay when printing */
            .fixed.inset-0 {
              position: static !important;
              background: transparent !important;
            }
            .overflow-y-auto {
              overflow: visible !important;
            }
            .max-h-\\[90vh\\] {
              max-height: none !important;
            }
            .shadow-xl {
              box-shadow: none !important;
            }
            .rounded-lg {
              border-radius: 0 !important;
            }
          }
        `
      }} />
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 print:relative print:inset-auto print:bg-transparent print:flex-none print:justify-start">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto print:shadow-none print:rounded-none print:max-w-none print:w-full print:mx-0 print:max-h-none print:overflow-visible">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b print:border-b-2 print:border-black">
            <h2 className="text-2xl font-bold text-gray-900 print:text-black">PHIẾU NHẬP KHO</h2>
            <div className="flex gap-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                🖨️ In phiếu
              </button>
              <button
                onClick={onClose}
                className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
              >
                ✕ Đóng
              </button>
            </div>
          </div>

          {/* Print Content */}
          <div className="p-6 print:bg-white print:text-black print-p-4 print-min-h-screen">
            {/* Company Header */}
            <div className="text-center mb-8 print-mb-6">
              <div className="text-2xl font-bold text-gray-900 mb-2">
                {companyInfo?.companyName || "CÔNG TY TNHH AQUACHEM"}
              </div>
              <div className="text-sm text-gray-600 mb-1">
                MST: {companyInfo?.taxCode || "AQC"} | ĐT: {companyInfo?.phone || "0326302451"} | EMAIL: {companyInfo?.email || "vongocluy12345@gmail.com"}
              </div>
              <div className="text-sm text-gray-600 mb-1">
                ĐỊA CHỈ: {companyInfo?.address || "Thôn Phú Hà, Xã Mỹ Đức, Huyện Phù Mỹ, Tỉnh Bình Định"}
              </div>
              <div className="text-sm text-gray-600 mb-4">
                BỘ PHẬN: {companyInfo?.department || "Quản lý kho"}
              </div>
              
              <div className="text-lg font-bold text-gray-900 mb-4">PHIẾU NHẬP KHO</div>
              <div className="text-sm text-gray-600">
                Mẫu số 01 - VT (Ban hành theo Thông tư số 133/2016/TT-BTC ngày 26/8/2016 của Bộ Tài chính)
              </div>
            </div>

            {/* Order Information */}
            <div className="mb-6 print-mb-4">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <span className="font-semibold">SỐ PHIẾU:</span> {order.orderNumber || 'N/A'}
                </div>
                <div>
                  <span className="font-semibold">NGÀY NHẬP:</span> {formatDate(order.orderDate)}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <span className="font-semibold">TÊN PHIẾU:</span> {order.orderName || 'N/A'}
                </div>
                <div>
                  <span className="font-semibold">KHO NHẬP:</span> {order.warehouseName || 'N/A'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <span className="font-semibold">NHÀ CUNG CẤP:</span> {order.supplierName || 'N/A'}
                </div>
                <div>
                  <span className="font-semibold">HÌNH THỨC TT:</span> {order.paymentMethod || 'N/A'}
                </div>
              </div>

              {/* Shipping Information - Compact Layout */}
              {(order.containerNumber || order.vehiclePlateNumber || order.driverName || order.billOfLadingNumber || order.totalWeight) && (
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">THÔNG TIN VẬN CHUYỂN</h3>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    {order.billOfLadingNumber && (
                      <div><span className="font-medium">Mã VC:</span> {order.billOfLadingNumber}</div>
                    )}
                    {order.containerNumber && (
                      <div><span className="font-medium">Container:</span> {order.containerNumber}</div>
                    )}
                    {order.vehiclePlateNumber && (
                      <div><span className="font-medium">Biển số:</span> {order.vehiclePlateNumber}</div>
                    )}
                    {order.driverName && (
                      <div><span className="font-medium">Tài xế:</span> {order.driverName}</div>
                    )}
                    {order.totalWeight && (
                      <div><span className="font-medium">Trọng lượng:</span> {order.totalWeight} kg</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Products Table */}
            <div className="mb-4 print-mb-3">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">DANH SÁCH HÀNG HÓA</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300 text-xs">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold text-xs">STT</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold text-xs">Tên sản phẩm</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold text-xs">Mã lô</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold text-xs">Vị trí</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold text-xs">Đơn vị</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold text-xs">Số lượng</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold text-xs">Đơn giá</th>
                      <th className="border border-gray-300 px-2 py-1 text-left font-semibold text-xs">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderDetails.length > 0 ? (
                      orderDetails.map((detail: any, index: number) => (
                        <tr key={index}>
                          <td className="border border-gray-300 px-2 py-1 text-xs">{index + 1}</td>
                          <td className="border border-gray-300 px-2 py-1 text-xs">{detail.productName || 'N/A'}</td>
                          <td className="border border-gray-300 px-2 py-1 text-xs">{detail.batchNumber || 'N/A'}</td>
                          <td className="border border-gray-300 px-2 py-1 text-xs">{detail.cellName || 'N/A'}</td>
                          <td className="border border-gray-300 px-2 py-1 text-xs">{detail.unit || 'kg'}</td>
                          <td className="border border-gray-300 px-2 py-1 text-xs text-right">{detail.quantity || 0}</td>
                          <td className="border border-gray-300 px-2 py-1 text-xs text-right">{formatCurrency(detail.unitPrice || 0)}</td>
                          <td className="border border-gray-300 px-2 py-1 text-xs text-right font-semibold">{formatCurrency(detail.totalPrice || 0)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="border border-gray-300 px-2 py-1 text-center text-gray-500 text-xs">
                          Chưa có sản phẩm nào
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-100 font-bold">
                      <td colSpan={5} className="border border-gray-300 px-2 py-1 text-center text-xs">TỔNG CỘNG</td>
                      <td className="border border-gray-300 px-2 py-1 text-right text-xs">
                        {orderDetails.reduce((sum: number, detail: any) => sum + (detail.quantity || 0), 0)}
                      </td>
                      <td className="border border-gray-300 px-2 py-1"></td>
                      <td className="border border-gray-300 px-2 py-1 text-right text-xs">{formatCurrency(totalAmount)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Summary */}
            <div className="mb-6 print-mb-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="mb-2">
                  <span className="font-semibold">Tổng số tiền (viết bằng chữ):</span> {totalAmountInWords}
                </div>
                {order.notes && (
                  <div className="mb-2">
                    <span className="font-semibold">Ghi chú:</span> {order.notes}
                  </div>
                )}
              </div>
            </div>

            {/* Signatures */}
            <div className="signature-section mt-8 border-t border-gray-300 pt-6">
              <div className="signature-grid grid grid-cols-5 gap-4 text-center">
                <div className="signature-item">
                  <div className="font-semibold mb-8">Người lập phiếu</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
                <div className="signature-item">
                  <div className="font-semibold mb-8">Người giao hàng</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
                <div className="signature-item">
                  <div className="font-semibold mb-8">Thủ kho</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
                <div className="signature-item">
                  <div className="font-semibold mb-8">Kế toán trưởng</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
                <div className="signature-item">
                  <div className="font-semibold mb-8">Giám đốc</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
              </div>
            </div>

            <div className="text-center mt-8 text-sm text-gray-600">
              Ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrintImportForm;