import React, { useState, useEffect } from 'react';
import { useNotification } from '../modals/NotificationSystem';

interface CreateBatchFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CreateBatchForm: React.FC<CreateBatchFormProps> = ({ onClose, onSuccess }) => {
  const { showNotification } = useNotification();
  
  // Helper function to generate unique batch number
  const generateUniqueBatchNumber = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 5);
    return `BATCH-${timestamp}-${random}`;
  };

  // Form state - giống hệt ProductBatchManagement
  const [formData, setFormData] = useState({
    batchNumber: generateUniqueBatchNumber(), // Tự động tạo mã lô hàng unique
    batchName: '',
    description: '',
    productId: '',
    productionDate: '',
    expiryDate: '',
    quantity: 0,
    status: 'Active',
    qualityStatus: 'Good',
    supplierId: '',
    unitPrice: 0,
    notes: '',
    // Thêm 3 trường mới từ database schema
    ngayVe: '',           // ngay_ve - Ngày hàng về (chung)
    soDotVe: 0,           // so_dot_ve - Số đợt về
    soXeContainerTungDot: 0, // so_xecontainer_tungdot - Số xe container từng đợt
    // Thêm mảng ngày về cho từng đợt
    ngayVeDetails: [] as string[] // Mảng chứa ngày về cho từng đợt
  });

  // State for loading data
  const [products, setProducts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);


  // Load products and suppliers on component mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const { apiService } = await import('../../services/ApiService');
        
        // Load products - sửa API endpoint
        const productsResponse = await apiService.get('/products') as any;
        console.log('Products response:', productsResponse);
        setProducts(productsResponse || []);
        
        // Load suppliers - sửa API endpoint
        const suppliersResponse = await apiService.get('/suppliers') as any;
        console.log('Suppliers response:', suppliersResponse);
        setSuppliers(suppliersResponse || []);
        
      } catch (error) {
        console.error('Error loading data:', error);
        showNotification({
          message: 'Lỗi khi tải dữ liệu sản phẩm và nhà cung cấp!',
          type: 'error',
          duration: 3000
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

  // useEffect để tự động tạo ngayVeDetails khi soDotVe thay đổi
  useEffect(() => {
    if (formData.soDotVe > 0) {
      const newNgayVeDetails = Array.from({ length: formData.soDotVe }, (_, index) => 
        formData.ngayVeDetails[index] || ''
      );
      setFormData(prev => ({
        ...prev,
        ngayVeDetails: newNgayVeDetails
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        ngayVeDetails: []
      }));
    }
  }, [formData.soDotVe]);

  // Handle save batch
  const handleSaveBatch = async () => {
    try {
      // Validate required fields
      if (!formData.batchNumber || !formData.batchName || !formData.productId) {
        showNotification({
          message: 'Vui lòng điền đầy đủ thông tin bắt buộc!',
          type: 'error',
          duration: 3000
        });
        return;
      }

      const { apiService } = await import('../../services/ApiService');
      
      // Try to save with current batch number first
      let currentBatchNumber = formData.batchNumber;
      let attempts = 0;
      const maxAttempts = 3;

      while (attempts < maxAttempts) {
        try {
          const batchData = {
            batchNumber: currentBatchNumber,
            batchName: formData.batchName,
            description: formData.description,
            productId: parseInt(formData.productId),
            quantity: formData.quantity,
            status: formData.status,
            supplierId: formData.supplierId ? parseInt(formData.supplierId) : null,
            unitPrice: formData.unitPrice || null,
            productionDate: formData.productionDate || null,
            expiryDate: formData.expiryDate || null,
            qualityStatus: 1, // 1=Good, 2=Damaged, 3=Expired, 4=Recalled
            notes: formData.notes,
            // Thêm 3 trường mới
            ngayVe: formData.ngayVe || null,
            soDotVe: formData.soDotVe || null,
            soXeContainerTungDot: formData.soXeContainerTungDot || null,
            ngayVeDetails: formData.ngayVeDetails // Gửi mảng ngày về
          };

          await apiService.post('/productbatches', batchData);
          
          // Show success notification
          showNotification({
            message: '📦 Tạo lô hàng thành công!',
            type: 'success',
            duration: 4000
          });
          
          onSuccess();
          return; // Success, exit the function
          
        } catch (error: any) {
          // Check if it's a "batch number already exists" error
          if (error?.response?.data?.message?.includes('already exists') && attempts < maxAttempts - 1) {
            // Generate new batch number and try again
            currentBatchNumber = generateUniqueBatchNumber();
            attempts++;
            console.log(`Batch number conflict, trying new number: ${currentBatchNumber}`);
            continue;
          } else {
            // Re-throw the error if it's not a batch number conflict or max attempts reached
            throw error;
          }
        }
      }
      
    } catch (error: any) {
      console.error('Error creating batch:', error);
      
      // Extract error message from API response
      let errorMessage = 'Lỗi khi tạo lô hàng!';
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      showNotification({
        message: errorMessage,
        type: 'error',
        duration: 5000
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mã lô hàng *
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Nhập mã lô hàng"
              value={formData.batchNumber}
              onChange={e => setFormData({...formData, batchNumber: e.target.value})}
            />
            <button
              type="button"
              onClick={() => setFormData({...formData, batchNumber: generateUniqueBatchNumber()})}
              className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm"
            >
              Tạo mới
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tên lô hàng *
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Nhập tên lô hàng"
            value={formData.batchName}
            onChange={e => setFormData({...formData, batchName: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Sản phẩm *
          </label>
          <select
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.productId}
            onChange={e => setFormData({...formData, productId: e.target.value})}
            disabled={isLoading}
          >
            <option value="">{isLoading ? 'Đang tải...' : 'Chọn sản phẩm'}</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.productName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nhà cung cấp
          </label>
          <select
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.supplierId}
            onChange={e => setFormData({...formData, supplierId: e.target.value})}
            disabled={isLoading}
          >
            <option value="">{isLoading ? 'Đang tải...' : 'Chọn nhà cung cấp'}</option>
            {suppliers.map(supplier => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.supplierName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ngày sản xuất
          </label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.productionDate}
            onChange={e => setFormData({...formData, productionDate: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hạn sử dụng
          </label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.expiryDate}
            onChange={e => setFormData({...formData, expiryDate: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Số lượng *
          </label>
          <input
            type="number"
            min="0"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Nhập số lượng"
            value={formData.quantity}
            onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Đơn giá
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Nhập đơn giá"
            value={formData.unitPrice}
            onChange={e => setFormData({...formData, unitPrice: parseFloat(e.target.value) || 0})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Trạng thái
          </label>
          <select
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.status}
            onChange={e => setFormData({...formData, status: e.target.value})}
          >
            <option value="Active">Hoạt động</option>
            <option value="Inactive">Không hoạt động</option>
            <option value="Expired">Hết hạn</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Chất lượng
          </label>
          <select
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.qualityStatus}
            onChange={e => setFormData({...formData, qualityStatus: e.target.value})}
          >
            <option value="Good">Tốt</option>
            <option value="Damaged">Hư hỏng</option>
            <option value="Expired">Hết hạn</option>
            <option value="Recalled">Thu hồi</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mô tả
          </label>
          <textarea
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
            placeholder="Nhập mô tả"
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ghi chú
          </label>
          <textarea
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={2}
            placeholder="Nhập ghi chú"
            value={formData.notes}
            onChange={e => setFormData({...formData, notes: e.target.value})}
          />
        </div>

        {/* Thêm 3 trường mới từ database schema */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ngày hàng về (chung)
          </label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.ngayVe}
            onChange={e => setFormData({...formData, ngayVe: e.target.value})}
          />
          <p className="text-xs text-gray-500 mt-1">
            Ngày chung cho tất cả đợt (nếu không có ngày riêng)
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Số đợt về
          </label>
          <input
            type="number"
            min="0"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Nhập số đợt về"
            value={formData.soDotVe}
            onChange={e => setFormData({...formData, soDotVe: parseInt(e.target.value) || 0})}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Số xe container từng đợt
          </label>
          <input
            type="number"
            min="0"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Nhập số xe container từng đợt"
            value={formData.soXeContainerTungDot}
            onChange={e => setFormData({...formData, soXeContainerTungDot: parseInt(e.target.value) || 0})}
          />
          <p className="text-xs text-gray-500 mt-1">
            Mỗi đợt có thể có ngày riêng hoặc cùng ngày
          </p>
        </div>

        {/* Hiển thị ngày về cho từng đợt nếu số đợt > 0 */}
        {formData.soDotVe > 0 && (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngày về cho từng đợt
            </label>
            <div className="space-y-2">
              {formData.ngayVeDetails.map((ngayVe, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600 w-20">
                    Đợt {index + 1}:
                  </label>
                  <input
                    type="date"
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={ngayVe}
                    onChange={e => {
                      const newNgayVeDetails = [...formData.ngayVeDetails];
                      newNgayVeDetails[index] = e.target.value;
                      setFormData({...formData, ngayVeDetails: newNgayVeDetails});
                    }}
                  />
                  <button
                    type="button"
                    className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                    onClick={() => {
                      const newNgayVeDetails = [...formData.ngayVeDetails];
                      newNgayVeDetails[index] = formData.ngayVe; // Copy từ ngày chung
                      setFormData({...formData, ngayVeDetails: newNgayVeDetails});
                    }}
                  >
                    Dùng ngày chung
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Có thể để trống để dùng ngày chung, hoặc nhập ngày riêng cho từng đợt
            </p>
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-3">
        <button 
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" 
          onClick={onClose}
        >
          Hủy
        </button>
        <button 
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" 
          onClick={handleSaveBatch}
        >
          Thêm mới
        </button>
      </div>
    </div>
  );
};

export default CreateBatchForm;
