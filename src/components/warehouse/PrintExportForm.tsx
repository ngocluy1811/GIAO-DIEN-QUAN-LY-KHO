import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/ApiService';

interface PrintExportFormProps {
  order: any;
  onClose: () => void;
}

const PrintExportForm: React.FC<PrintExportFormProps> = ({ order, onClose }) => {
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
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    // Get the print content
    const printContent = document.getElementById('print-content');
    if (!printContent) return;

    // Create the print HTML
    const printHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Phiếu xuất kho</title>
          <style>
            @page {
              margin: 1cm;
              size: A4;
            }
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .print-content {
              width: 100%;
              max-width: none;
            }
            .company-header {
              text-align: center;
              margin-bottom: 20px;
              font-weight: bold;
            }
            .form-title {
              text-align: center;
              font-size: 18px;
              font-weight: bold;
              margin: 20px 0;
              text-transform: uppercase;
            }
            .order-info {
              display: flex;
              justify-content: space-between;
              margin: 15px 0;
            }
            .order-info-left, .order-info-right {
              width: 48%;
            }
            .info-row {
              margin: 5px 0;
            }
            .info-label {
              font-weight: bold;
              display: inline-block;
              width: 120px;
            }
            .shipping-info {
              margin: 15px 0;
            }
            .shipping-info h4 {
              font-weight: bold;
              margin-bottom: 10px;
            }
            .shipping-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 10px;
            }
            .products-table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            .products-table th,
            .products-table td {
              border: 1px solid #000;
              padding: 8px;
              text-align: center;
            }
            .products-table th {
              background-color: #f0f0f0;
              font-weight: bold;
            }
            .total-section {
              margin: 20px 0;
              padding: 10px;
              background-color: #ffffcc;
            }
            .signature-section {
              margin-top: 30px;
            }
            .signature-grid {
              display: grid;
              grid-template-columns: repeat(5, 1fr);
              gap: 20px;
              text-align: center;
            }
            .signature-item {
              border: 1px solid #000;
              padding: 10px;
              min-height: 80px;
            }
            .signature-section {
              page-break-inside: avoid;
              break-inside: avoid;
              margin-top: 1.5rem;
              padding-top: 0.75rem;
              border-top: 1px solid #d1d5db;
              min-height: 120px;
            }
            .signature-grid {
              display: grid;
              grid-template-columns: repeat(5, 1fr);
              gap: 1rem;
              text-align: center;
            }
            .signature-item {
              page-break-inside: avoid;
              break-inside: avoid;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `;

    printWindow.document.write(printHTML);
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b print:border-b-2 print:border-black">
            <h2 className="text-2xl font-bold text-gray-900 print:text-black">PHIẾU XUẤT KHO</h2>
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
          <div id="print-content" className="p-6 print:bg-white print:text-black print-p-4 print-min-h-screen">
            {/* Company Header */}
            <div className="company-header">
              <div style={{fontSize: '20px', fontWeight: 'bold', marginBottom: '10px'}}>
                {companyInfo?.companyName || "CÔNG TY TNHH AQUACHEM"}
              </div>
              <div style={{fontSize: '14px', lineHeight: '1.4'}}>
                <div>MST: {companyInfo?.taxCode || "AQC"}</div>
                <div>ĐT: {companyInfo?.phone || "0326302451"}</div>
                <div>EMAIL: {companyInfo?.email || "vongocluy12345@gmail.com"}</div>
                <div>ĐỊA CHỈ: {companyInfo?.address || "Thôn Phú Hà, Xã Mỹ Đức, Huyện Phù Mỹ, Tỉnh Bình Định"}</div>
                <div>BỘ PHẬN: {companyInfo?.department || "Quản lý kho"}</div>
              </div>
            </div>

            {/* Form Title */}
            <div className="form-title">
              <h1>PHIẾU XUẤT KHO</h1>
              <p style={{fontSize: '12px', marginTop: '5px'}}>
                Mẫu số 01 - VT (Ban hành theo Thông tư số 133/2016/TT-BTC ngày 26/8/2016 của Bộ Tài chính)
              </p>
            </div>

            {/* Order Information */}
            <div className="order-info">
              <div className="order-info-left">
                <div className="info-row">
                  <span className="info-label">SỐ PHIẾU:</span>
                  <span>{order.orderNumber || 'N/A'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">TÊN PHIẾU:</span>
                  <span>{order.orderName || 'N/A'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">KHÁCH HÀNG:</span>
                  <span>{order.customerName || 'N/A'}</span>
                </div>
              </div>
              <div className="order-info-right">
                <div className="info-row">
                  <span className="info-label">NGÀY XUẤT:</span>
                  <span>{formatDate(order.orderDate)}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">KHO XUẤT:</span>
                  <span>{order.warehouseName || 'N/A'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">HÌNH THỨC TT:</span>
                  <span>{order.paymentMethod || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Shipping Information */}
            {(order.containerNumber || order.vehiclePlateNumber || order.driverName || order.billOfLadingNumber || order.totalWeight) && (
              <div className="shipping-info">
                <h4>THÔNG TIN VẬN CHUYỂN</h4>
                <div className="shipping-grid">
                  {order.billOfLadingNumber && (
                    <div><span className="info-label">Mã VC:</span> {order.billOfLadingNumber}</div>
                  )}
                  {order.containerNumber && (
                    <div><span className="info-label">Container:</span> {order.containerNumber}</div>
                  )}
                  {order.vehiclePlateNumber && (
                    <div><span className="info-label">Biển số:</span> {order.vehiclePlateNumber}</div>
                  )}
                  {order.driverName && (
                    <div><span className="info-label">Tài xế:</span> {order.driverName}</div>
                  )}
                  {order.totalWeight && (
                    <div><span className="info-label">Trọng lượng:</span> {order.totalWeight} kg</div>
                  )}
                </div>
              </div>
            )}
            </div>

            {/* Products Table */}
            <div style={{margin: '20px 0'}}>
              <h3 style={{fontSize: '16px', fontWeight: 'bold', marginBottom: '10px'}}>DANH SÁCH HÀNG HÓA</h3>
              <table className="products-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tên sản phẩm</th>
                    <th>Mã lô</th>
                    <th>Vị trí</th>
                    <th>Đơn vị</th>
                    <th>Số lượng</th>
                    <th>Đơn giá</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {orderDetails.length > 0 ? (
                    orderDetails.map((detail: any, index: number) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{detail.productName || 'N/A'}</td>
                        <td>{detail.batchNumber || 'N/A'}</td>
                        <td>{detail.cellName || 'N/A'}</td>
                        <td>{detail.unit || 'kg'}</td>
                        <td>{detail.quantity || 0}</td>
                        <td>{formatCurrency(detail.unitPrice || 0)}</td>
                        <td>{formatCurrency(detail.totalPrice || 0)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} style={{textAlign: 'center', padding: '10px', color: '#666'}}>
                        Chưa có sản phẩm nào
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr style={{backgroundColor: '#f0f0f0', fontWeight: 'bold'}}>
                    <td colSpan={5} style={{textAlign: 'center'}}>TỔNG CỘNG</td>
                    <td>{orderDetails.reduce((sum: number, detail: any) => sum + (detail.quantity || 0), 0)}</td>
                    <td></td>
                    <td style={{fontWeight: 'bold'}}>{formatCurrency(totalAmount)}</td>
                  </tr>
                </tfoot>
                </table>
              </div>
            </div>

            {/* Summary */}
            <div className="total-section">
              <div style={{marginBottom: '5px'}}>
                <span style={{fontWeight: 'bold'}}>Tổng số tiền (viết bằng chữ):</span> {totalAmountInWords}
              </div>
              {order.notes && (
                <div>
                  <span style={{fontWeight: 'bold'}}>Ghi chú:</span> {order.notes}
                </div>
              )}
            </div>

            {/* Signatures */}
            <div className="signature-section">
              <div className="signature-grid">
                <div className="signature-item">
                  <div style={{fontWeight: 'bold', marginBottom: '5px'}}>Người lập phiếu</div>
                  <div style={{fontSize: '12px', color: '#666'}}>(Ký, họ tên)</div>
                </div>
                <div className="signature-item">
                  <div style={{fontWeight: 'bold', marginBottom: '5px'}}>Người nhận hàng</div>
                  <div style={{fontSize: '12px', color: '#666'}}>(Ký, họ tên)</div>
                </div>
                <div className="signature-item">
                  <div style={{fontWeight: 'bold', marginBottom: '5px'}}>Thủ kho</div>
                  <div style={{fontSize: '12px', color: '#666'}}>(Ký, họ tên)</div>
                </div>
                <div className="signature-item">
                  <div style={{fontWeight: 'bold', marginBottom: '5px'}}>Kế toán trưởng</div>
                  <div style={{fontSize: '12px', color: '#666'}}>(Ký, họ tên)</div>
                </div>
                <div className="signature-item">
                  <div style={{fontWeight: 'bold', marginBottom: '5px'}}>Giám đốc</div>
                  <div style={{fontSize: '12px', color: '#666'}}>(Ký, họ tên)</div>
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

export default PrintExportForm;