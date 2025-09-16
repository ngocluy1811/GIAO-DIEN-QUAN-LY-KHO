import React, { useState } from 'react';
import { XIcon, PlusIcon, TrashIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
type ImportModalProps = {
  onClose: () => void;
  warehouse: string;
};
const ImportModal: React.FC<ImportModalProps> = ({
  onClose,
  warehouse
}) => {
  const {
    isButtonVisible
  } = usePermission();
  // If user doesn't have permission to see this form, don't render it
  if (!isButtonVisible('form_import')) {
    return null;
  }
  const [items, setItems] = useState([{
    id: 1,
    product: '',
    quantity: 0,
    supplier: '',
    lotNumber: ''
  }]);
  const addItem = () => {
    if (!isButtonVisible('btn_import_add_item')) return;
    const newItem = {
      id: items.length + 1,
      product: '',
      quantity: 0,
      supplier: '',
      lotNumber: ''
    };
    setItems([...items, newItem]);
  };
  const removeItem = (id: number) => {
    if (!isButtonVisible('btn_import_remove_item')) return;
    if (items.length === 1) return;
    setItems(items.filter(item => item.id !== id));
  };
  const handleChange = (id: number, field: string, value: string | number) => {
    setItems(items.map(item => item.id === id ? {
      ...item,
      [field]: value
    } : item));
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isButtonVisible('btn_import_save')) return;
    // Here you would handle the actual import logic
    console.log('Import items:', items);
    onClose();
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl">
        <div className="bg-green-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold">Nhập kho - {warehouse}</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngày nhập:
            </label>
            <input type="date" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500" defaultValue={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Danh sách hàng nhập:
              </label>
              {isButtonVisible('btn_import_add_item') && <button type="button" onClick={addItem} className="bg-green-600 text-white px-3 py-1 rounded-md text-sm flex items-center hover:bg-green-700">
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Thêm hàng
                </button>}
            </div>
            <div className="border border-gray-300 rounded-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sản phẩm
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Số lượng
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nhà cung cấp
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lô hàng
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {items.map(item => <tr key={item.id}>
                      <td className="px-4 py-2">
                        <select className="border border-gray-300 rounded-md px-3 py-1 w-full" value={item.product} onChange={e => handleChange(item.id, 'product', e.target.value)}>
                          <option value="">-- Chọn sản phẩm --</option>
                          <option value="NPK 16-16-8">NPK 16-16-8</option>
                          <option value="Ure">Ure</option>
                          <option value="DAP">DAP</option>
                          <option value="Kali">Kali</option>
                          <option value="Lân">Lân</option>
                        </select>
                      </td>
                      <td className="px-4 py-2">
                        <input type="number" className="border border-gray-300 rounded-md px-3 py-1 w-full" value={item.quantity} onChange={e => handleChange(item.id, 'quantity', parseInt(e.target.value) || 0)} min="0" />
                      </td>
                      <td className="px-4 py-2">
                        <input type="text" className="border border-gray-300 rounded-md px-3 py-1 w-full" value={item.supplier} onChange={e => handleChange(item.id, 'supplier', e.target.value)} placeholder="Nhà cung cấp" />
                      </td>
                      <td className="px-4 py-2">
                        <input type="text" className="border border-gray-300 rounded-md px-3 py-1 w-full" value={item.lotNumber} onChange={e => handleChange(item.id, 'lotNumber', e.target.value)} placeholder="Số lô" />
                      </td>
                      <td className="px-4 py-2 text-right">
                        {isButtonVisible('btn_import_remove_item') && items.length > 1 && <button type="button" onClick={() => removeItem(item.id)} className="text-red-600 hover:text-red-800">
                              <TrashIcon className="h-5 w-5" />
                            </button>}
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ghi chú:
            </label>
            <textarea className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 h-24" placeholder="Nhập ghi chú về đợt nhập hàng này..."></textarea>
          </div>
          <div className="flex justify-end space-x-3">
            {isButtonVisible('btn_import_cancel') && <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                Hủy
              </button>}
            {isButtonVisible('btn_import_save') && <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                Lưu và nhập kho
              </button>}
          </div>
        </form>
      </div>
    </div>;
};
export default ImportModal;