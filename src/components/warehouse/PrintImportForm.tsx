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

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (printWindow) {
      const printContent = document.getElementById('print-content');
      if (printContent) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>PHIẾU NHẬP KHO</title>
              <style>
                * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
                }
                body {
                  font-family: 'Times New Roman', serif;
                  font-size: 12px;
                  line-height: 1.4;
                  color: #000;
                  background: white;
                }
                @page {
                  margin: 1.5cm;
                  size: A4;
                }
                .company-header {
                  text-align: center;
                  margin-bottom: 20px;
                  border-bottom: 2px solid #000;
                  padding-bottom: 15px;
                }
                .company-name {
                  font-size: 18px;
                  font-weight: bold;
                  text-transform: uppercase;
                  margin-bottom: 8px;
                }
                .company-info {
                  font-size: 11px;
                  line-height: 1.3;
                }
                .form-title {
                  text-align: center;
                  font-size: 16px;
                  font-weight: bold;
                  margin: 20px 0;
                  text-transform: uppercase;
                }
                .order-info {
                  display: grid;
                  grid-template-columns: 1fr 1fr;
                  gap: 15px;
                  margin-bottom: 15px;
                  font-size: 11px;
                }
                .order-info-left, .order-info-right {
                  display: flex;
                  flex-direction: column;
                  gap: 5px;
                }
                .info-row {
                  display: flex;
                  justify-content: space-between;
                }
                .info-label {
                  font-weight: bold;
                }
                .shipping-info {
                  margin-bottom: 15px;
                  font-size: 11px;
                }
                .shipping-grid {
                  display: grid;
                  grid-template-columns: repeat(3, 1fr);
                  gap: 10px;
                }
                .products-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-bottom: 15px;
                  font-size: 10px;
                }
                .products-table th,
                .products-table td {
                  border: 1px solid #000;
                  padding: 4px 6px;
                  text-align: left;
                }
                .products-table th {
                  background-color: #f0f0f0;
                  font-weight: bold;
                  text-align: center;
                }
                .products-table .text-right {
                  text-align: right;
                }
                .total-section {
                  background-color: #ffffcc;
                  border: 1px solid #000;
                  padding: 8px;
                  margin-bottom: 15px;
                  font-size: 11px;
                }
                .signature-section {
                  margin-top: 30px;
                  page-break-inside: avoid;
                }
                .signature-grid {
                  display: grid;
                  grid-template-columns: repeat(5, 1fr);
                  gap: 15px;
                  text-align: center;
                }
                .signature-item {
                  border: 1px solid #ccc;
                  padding: 10px 5px;
                  min-height: 80px;
                  display: flex;
                  flex-direction: column;
                  justify-content: space-between;
                }
                .signature-title {
                  font-weight: bold;
                  font-size: 11px;
                  margin-bottom: 20px;
                }
                .signature-line {
                  font-size: 10px;
                  color: #666;
                }
                .print-date {
                  text-align: right;
                  margin-top: 20px;
                  font-size: 11px;
                }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
      }
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @media print {
            * {
              -webkit-print-color-adjust: exact !important;
              color-adjust: exact !important;
              margin: 0 !important;
              padding: 0 !important;
            }
            
            body {
              font-family: 'Times New Roman', serif !important;
              font-size: 12px !important;
              line-height: 1.4 !important;
              color: #000 !important;
              background: white !important;
            }
            
            @page {
              margin: 1.5cm !important;
              size: A4 !important;
            }
            
            /* Hide all non-print elements */
            .print\\:hidden {
              display: none !important;
            }
            
            /* Print content styling */
            .print-content {
              width: 100% !important;
              max-width: none !important;
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              color: black !important;
            }
            
            /* Company header */
            .company-header {
              text-align: center !important;
              margin-bottom: 20px !important;
              border-bottom: 2px solid #000 !important;
              padding-bottom: 15px !important;
            }
            
            .company-name {
              font-size: 18px !important;
              font-weight: bold !important;
              text-transform: uppercase !important;
              margin-bottom: 8px !important;
            }
            
            .company-info {
              font-size: 11px !important;
              line-height: 1.3 !important;
            }
            
            /* Form title */
            .form-title {
              text-align: center !important;
              font-size: 16px !important;
              font-weight: bold !important;
              margin: 20px 0 !important;
              text-transform: uppercase !important;
            }
            
            /* Order info */
            .order-info {
              display: grid !important;
              grid-template-columns: 1fr 1fr !important;
              gap: 15px !important;
              margin-bottom: 15px !important;
              font-size: 11px !important;
            }
            
            .order-info-left, .order-info-right {
              display: flex !important;
              flex-direction: column !important;
              gap: 5px !important;
            }
            
            .info-row {
              display: flex !important;
              justify-content: space-between !important;
            }
            
            .info-label {
              font-weight: bold !important;
            }
            
            /* Shipping info */
            .shipping-info {
              margin-bottom: 15px !important;
              font-size: 11px !important;
            }
            
            .shipping-grid {
              display: grid !important;
              grid-template-columns: repeat(3, 1fr) !important;
              gap: 10px !important;
            }
            
            /* Products table */
            .products-table {
              width: 100% !important;
              border-collapse: collapse !important;
              margin-bottom: 15px !important;
              font-size: 10px !important;
            }
            
            .products-table th,
            .products-table td {
              border: 1px solid #000 !important;
              padding: 4px 6px !important;
              text-align: left !important;
            }
            
            .products-table th {
              background-color: #f0f0f0 !important;
              font-weight: bold !important;
              text-align: center !important;
            }
            
            .products-table .text-right {
              text-align: right !important;
            }
            
            /* Total section */
            .total-section {
              background-color: #ffffcc !important;
              border: 1px solid #000 !important;
              padding: 8px !important;
              margin-bottom: 15px !important;
              font-size: 11px !important;
            }
            
            /* Signature section */
            .signature-section {
              margin-top: 30px !important;
              page-break-inside: avoid !important;
            }
            
            .signature-grid {
              display: grid !important;
              grid-template-columns: repeat(5, 1fr) !important;
              gap: 15px !important;
              text-align: center !important;
            }
            
            .signature-item {
              border: 1px solid #ccc !important;
              padding: 10px 5px !important;
              min-height: 80px !important;
              display: flex !important;
              flex-direction: column !important;
              justify-content: space-between !important;
            }
            
            .signature-title {
              font-weight: bold !important;
              font-size: 11px !important;
              margin-bottom: 20px !important;
            }
            
            .signature-line {
              font-size: 10px !important;
              color: #666 !important;
            }
            
            /* Date */
            .print-date {
              text-align: right !important;
              margin-top: 20px !important;
              font-size: 11px !important;
            }
            
            /* Hide modal elements */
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
                onClick={handlePrint}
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
          <div id="print-content" className="p-6 print:bg-white print:text-black print-content">
            {/* Company Header */}
            <div className="text-center mb-8 border-b-2 border-gray-300 pb-6">
              <div className="text-2xl font-bold text-gray-900 mb-4 uppercase">
                {companyInfo?.companyName || "CÔNG TY TNHH AQUACHEM"}
              </div>
              <div className="text-sm text-gray-600 mb-2">
                <span className="font-semibold">MST:</span> {companyInfo?.taxCode || "AQC"} | 
                <span className="font-semibold"> ĐT:</span> {companyInfo?.phone || "0326302451"} | 
                <span className="font-semibold"> EMAIL:</span> {companyInfo?.email || "vongocluy12345@gmail.com"}
              </div>
              <div className="text-sm text-gray-600 mb-2">
                <span className="font-semibold">ĐỊA CHỈ:</span> {companyInfo?.address || "Thôn Phú Hà, Xã Mỹ Đức, Huyện Phù Mỹ, Tỉnh Bình Định"}
              </div>
              <div className="text-sm text-gray-600 mb-4">
                <span className="font-semibold">BỘ PHẬN:</span> {companyInfo?.department || "Quản lý kho"}
              </div>
              
              <div className="text-xl font-bold text-gray-900 mb-2 uppercase">PHIẾU NHẬP KHO</div>
              <div className="text-xs text-gray-500">
                Mẫu số 01 - VT (Ban hành theo Thông tư số 133/2016/TT-BTC ngày 26/8/2016 của Bộ Tài chính)
              </div>
            </div>

            {/* Order Information */}
            <div className="mb-6 bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-300 pb-2">THÔNG TIN ĐƠN HÀNG</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">SỐ PHIẾU:</span>
                    <span className="text-gray-900 font-medium">{order.orderNumber || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">TÊN PHIẾU:</span>
                    <span className="text-gray-900 font-medium">{order.orderName || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">NHÀ CUNG CẤP:</span>
                    <span className="text-gray-900 font-medium">{order.supplierName || 'N/A'}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">NGÀY NHẬP:</span>
                    <span className="text-gray-900 font-medium">{formatDate(order.orderDate)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">KHO NHẬP:</span>
                    <span className="text-gray-900 font-medium">{order.warehouseName || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">HÌNH THỨC TT:</span>
                    <span className="text-gray-900 font-medium">{order.paymentMethod || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Information */}
            {(order.containerNumber || order.vehiclePlateNumber || order.driverName || order.billOfLadingNumber || order.totalWeight) && (
              <div className="mb-6 bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-blue-300 pb-2">THÔNG TIN VẬN CHUYỂN</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {order.billOfLadingNumber && (
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Mã VC:</span>
                      <span className="text-gray-900 font-medium">{order.billOfLadingNumber}</span>
                    </div>
                  )}
                  {order.containerNumber && (
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Container:</span>
                      <span className="text-gray-900 font-medium">{order.containerNumber}</span>
                    </div>
                  )}
                  {order.vehiclePlateNumber && (
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Biển số:</span>
                      <span className="text-gray-900 font-medium">{order.vehiclePlateNumber}</span>
                    </div>
                  )}
                  {order.driverName && (
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Tài xế:</span>
                      <span className="text-gray-900 font-medium">{order.driverName}</span>
                    </div>
                  )}
                  {order.totalWeight && (
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-700">Trọng lượng:</span>
                      <span className="text-gray-900 font-medium">{order.totalWeight} kg</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Products Table */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-300 pb-2">DANH SÁCH HÀNG HÓA</h3>
              <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-gray-200">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 border-b border-gray-200">STT</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 border-b border-gray-200">Tên sản phẩm</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 border-b border-gray-200">Mã lô</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 border-b border-gray-200">Vị trí</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 border-b border-gray-200">Đơn vị</th>
                      <th className="px-4 py-3 text-right font-semibold text-gray-700 border-b border-gray-200">Số lượng</th>
                      <th className="px-4 py-3 text-right font-semibold text-gray-700 border-b border-gray-200">Đơn giá</th>
                      <th className="px-4 py-3 text-right font-semibold text-gray-700 border-b border-gray-200">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderDetails.length > 0 ? (
                      orderDetails.map((detail: any, index: number) => (
                        <tr key={index} className="hover:bg-gray-50 border-b border-gray-200">
                          <td className="px-4 py-3 text-gray-900 font-medium">{index + 1}</td>
                          <td className="px-4 py-3 text-gray-900">{detail.productName || 'N/A'}</td>
                          <td className="px-4 py-3 text-gray-900">{detail.batchNumber || 'N/A'}</td>
                          <td className="px-4 py-3 text-gray-900">{detail.cellName || 'N/A'}</td>
                          <td className="px-4 py-3 text-gray-900">{detail.unit || 'kg'}</td>
                          <td className="px-4 py-3 text-right text-gray-900 font-medium">{detail.quantity || 0}</td>
                          <td className="px-4 py-3 text-right text-gray-900 font-medium">{formatCurrency((detail.totalPrice || 0) / (detail.quantity || 1))}</td>
                          <td className="px-4 py-3 text-right text-gray-900 font-semibold">{formatCurrency(detail.totalPrice || 0)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                          Chưa có sản phẩm nào
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-100 font-bold border-t-2 border-gray-300">
                      <td colSpan={5} className="px-4 py-3 text-center text-gray-900">TỔNG CỘNG</td>
                      <td className="px-4 py-3 text-right text-gray-900">
                        {orderDetails.reduce((sum: number, detail: any) => sum + (detail.quantity || 0), 0)}
                      </td>
                      <td className="px-4 py-3"></td>
                      <td className="px-4 py-3 text-right text-gray-900">{formatCurrency(totalAmount)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Summary */}
            <div className="mb-6 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-yellow-300 pb-2">TỔNG KẾT</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Tổng số tiền (viết bằng chữ):</span>
                  <span className="text-gray-900 font-medium">{totalAmountInWords}</span>
                </div>
                {order.notes && (
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">Ghi chú:</span>
                    <span className="text-gray-900 font-medium">{order.notes}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Signatures */}
            <div className="mb-6 bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-300 pb-2">CHỮ KÝ</h3>
              <div className="grid grid-cols-5 gap-4">
                <div className="text-center p-3 border border-gray-300 rounded-lg bg-white">
                  <div className="font-semibold text-gray-900 mb-4">Người lập phiếu</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
                <div className="text-center p-3 border border-gray-300 rounded-lg bg-white">
                  <div className="font-semibold text-gray-900 mb-4">Người giao hàng</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
                <div className="text-center p-3 border border-gray-300 rounded-lg bg-white">
                  <div className="font-semibold text-gray-900 mb-4">Thủ kho</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
                <div className="text-center p-3 border border-gray-300 rounded-lg bg-white">
                  <div className="font-semibold text-gray-900 mb-4">Kế toán trưởng</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
                <div className="text-center p-3 border border-gray-300 rounded-lg bg-white">
                  <div className="font-semibold text-gray-900 mb-4">Giám đốc</div>
                  <div className="text-sm text-gray-600">(Ký, họ tên)</div>
                </div>
              </div>
            </div>

            <div className="text-right text-sm text-gray-600 italic">
              Ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrintImportForm;