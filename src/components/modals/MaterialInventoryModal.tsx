import React, { useState } from 'react';
import { XIcon, PlusIcon, Search, FilterIcon, ArrowUpIcon, ArrowDownIcon, RefreshCwIcon, AlertCircleIcon } from 'lucide-react';
type Material = {
  id: string;
  name: string;
  stock: string;
  location: string;
  status: string;
  lastChecked: string;
  supplier: string;
  purity?: string;
  nitrogenContent?: string;
  p2o5Content?: string;
  k2oContent?: string;
  components?: Array<{
    name: string;
    amount: string;
  }>;
};
type MaterialInventoryModalProps = {
  onClose: () => void;
  onSave: (materials: Material[]) => void;
  materials: Material[];
};
const MaterialInventoryModal: React.FC<MaterialInventoryModalProps> = ({
  onClose,
  onSave,
  materials
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  // New material form state
  const [newMaterial, setNewMaterial] = useState<Partial<Material>>({
    id: '',
    name: '',
    stock: '',
    location: '',
    status: 'sufficient',
    supplier: '',
    lastChecked: new Date().toLocaleDateString('vi-VN')
  });
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  const handleAddMaterial = () => {
    setShowAddMaterial(true);
    setEditingMaterial(null);
    setNewMaterial({
      id: '',
      name: '',
      stock: '',
      location: '',
      status: 'sufficient',
      supplier: '',
      lastChecked: new Date().toLocaleDateString('vi-VN')
    });
  };
  const handleEditMaterial = (material: Material) => {
    setShowAddMaterial(true);
    setEditingMaterial(material);
    setNewMaterial(material);
  };
  const handleSaveMaterial = () => {
    if (!newMaterial.id || !newMaterial.name || !newMaterial.stock) {
      alert('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }
    const updatedMaterials = [...materials];
    if (editingMaterial) {
      // Update existing material
      const index = updatedMaterials.findIndex(m => m.id === editingMaterial.id);
      if (index !== -1) {
        updatedMaterials[index] = newMaterial as Material;
      }
    } else {
      // Add new material
      updatedMaterials.push(newMaterial as Material);
    }
    onSave(updatedMaterials);
    setShowAddMaterial(false);
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const {
      name,
      value
    } = e.target;
    setNewMaterial({
      ...newMaterial,
      [name]: value
    });
  };
  // Filter and sort materials
  const filteredMaterials = materials.filter(material => {
    if (statusFilter !== 'all' && material.status !== statusFilter) {
      return false;
    }
    if (searchQuery && !material.name.toLowerCase().includes(searchQuery.toLowerCase()) && !material.id.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortField === 'name') {
      return sortDirection === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    } else if (sortField === 'stock') {
      const aValue = parseFloat(a.stock.split(' ')[0]);
      const bValue = parseFloat(b.stock.split(' ')[0]);
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    } else if (sortField === 'status') {
      const statusOrder = {
        sufficient: 0,
        warning: 1,
        low: 2
      };
      return sortDirection === 'asc' ? statusOrder[a.status as keyof typeof statusOrder] - statusOrder[b.status as keyof typeof statusOrder] : statusOrder[b.status as keyof typeof statusOrder] - statusOrder[a.status as keyof typeof statusOrder];
    }
    return 0;
  });
  const getMaterialStatusColor = (status: string) => {
    switch (status) {
      case 'sufficient':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const getMaterialStatusText = (status: string) => {
    switch (status) {
      case 'sufficient':
        return 'Đủ dùng';
      case 'warning':
        return 'Sắp hết';
      case 'low':
        return 'Cần nhập thêm';
      default:
        return 'Không xác định';
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <div className="bg-green-600 p-4 text-white flex justify-between items-center rounded-t-lg">
          <h2 className="text-lg font-semibold">Quản lý nguyên liệu</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        {showAddMaterial ? <div className="p-6">
            <h3 className="text-lg font-medium mb-4">
              {editingMaterial ? 'Chỉnh sửa nguyên liệu' : 'Thêm nguyên liệu mới'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mã nguyên liệu <span className="text-red-500">*</span>
                </label>
                <input type="text" name="id" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" value={newMaterial.id} onChange={handleInputChange} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên nguyên liệu <span className="text-red-500">*</span>
                </label>
                <input type="text" name="name" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" value={newMaterial.name} onChange={handleInputChange} required />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số lượng tồn kho <span className="text-red-500">*</span>
                </label>
                <input type="text" name="stock" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" value={newMaterial.stock} onChange={handleInputChange} placeholder="95 tấn" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vị trí lưu trữ
                </label>
                <input type="text" name="location" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" value={newMaterial.location} onChange={handleInputChange} placeholder="Kho A (A031)" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái
                </label>
                <select name="status" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" value={newMaterial.status} onChange={handleInputChange}>
                  <option value="sufficient">Đủ dùng</option>
                  <option value="warning">Sắp hết</option>
                  <option value="low">Cần nhập thêm</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Độ tinh khiết
                </label>
                <input type="text" name="purity" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" value={newMaterial.purity || ''} onChange={handleInputChange} placeholder="99%" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hàm lượng đặc trưng
                </label>
                <input type="text" name="nitrogenContent" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" value={newMaterial.nitrogenContent || ''} onChange={handleInputChange} placeholder="N: 46.3%" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nhà cung cấp
                </label>
                <input type="text" name="supplier" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" value={newMaterial.supplier} onChange={handleInputChange} />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button type="button" onClick={handleSaveMaterial} className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors">
                {editingMaterial ? 'Cập nhật nguyên liệu' : 'Thêm nguyên liệu'}
              </button>
              <button type="button" onClick={() => setShowAddMaterial(false)} className="flex-1 bg-white border border-gray-300 py-2 px-4 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
                Hủy
              </button>
            </div>
          </div> : <>
            <div className="p-4 border-b">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -mt-2 h-4 w-4 text-gray-400" />
                    <input type="text" placeholder="Tìm kiếm nguyên liệu..." className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  </div>
                  <div className="ml-4 flex items-center">
                    <FilterIcon className="h-4 w-4 text-gray-400 mr-1" />
                    <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-500" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                      <option value="all">Tất cả trạng thái</option>
                      <option value="sufficient">Đủ dùng</option>
                      <option value="warning">Sắp hết</option>
                      <option value="low">Cần nhập thêm</option>
                    </select>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="bg-green-600 text-white px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-green-700" onClick={handleAddMaterial}>
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Thêm nguyên liệu
                  </button>
                  <button className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-gray-200">
                    <RefreshCwIcon className="h-4 w-4 mr-1" />
                    Làm mới
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('name')}>
                        <div className="flex items-center">
                          <span>Nguyên liệu</span>
                          {sortField === 'name' && (sortDirection === 'asc' ? <ArrowUpIcon className="h-4 w-4 ml-1" /> : <ArrowDownIcon className="h-4 w-4 ml-1" />)}
                        </div>
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('stock')}>
                        <div className="flex items-center">
                          <span>Tồn kho</span>
                          {sortField === 'stock' && (sortDirection === 'asc' ? <ArrowUpIcon className="h-4 w-4 ml-1" /> : <ArrowDownIcon className="h-4 w-4 ml-1" />)}
                        </div>
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thông số kỹ thuật
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vị trí
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('status')}>
                        <div className="flex items-center">
                          <span>Trạng thái</span>
                          {sortField === 'status' && (sortDirection === 'asc' ? <ArrowUpIcon className="h-4 w-4 ml-1" /> : <ArrowDownIcon className="h-4 w-4 ml-1" />)}
                        </div>
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cập nhật cuối
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredMaterials.map(material => <tr key={material.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-900">
                            {material.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {material.id}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{material.stock}</div>
                          {material.supplier && <div className="text-xs text-gray-500">
                              {material.supplier}
                            </div>}
                        </td>
                        <td className="px-4 py-3">
                          {material.purity && <div className="text-sm">
                              Độ tinh khiết: {material.purity}
                            </div>}
                          {material.nitrogenContent && <div className="text-sm">
                              Hàm lượng N: {material.nitrogenContent}
                            </div>}
                          {material.p2o5Content && <div className="text-sm">
                              P₂O₅: {material.p2o5Content}
                            </div>}
                          {material.k2oContent && <div className="text-sm">
                              K₂O: {material.k2oContent}
                            </div>}
                          {material.components && <div className="text-sm">
                              {material.components.slice(0, 2).map((comp, idx) => <div key={idx}>
                                    {comp.name}: {comp.amount}
                                  </div>)}
                              {material.components.length > 2 && <div className="text-xs text-gray-500">
                                  +{material.components.length - 2} thành phần
                                  khác
                                </div>}
                            </div>}
                        </td>
                        <td className="px-4 py-3">{material.location}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getMaterialStatusColor(material.status)}`}>
                            {getMaterialStatusText(material.status)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {material.lastChecked}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <button className="text-indigo-600 hover:text-indigo-900 mr-3" onClick={() => handleEditMaterial(material)}>
                            Sửa
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            Xóa
                          </button>
                        </td>
                      </tr>)}
                  </tbody>
                </table>
              </div>
              {filteredMaterials.length === 0 && <div className="text-center py-6">
                  <p className="text-gray-500">
                    Không tìm thấy nguyên liệu phù hợp
                  </p>
                </div>}
              <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-md p-4 flex items-start">
                <AlertCircleIcon className="h-5 w-5 text-yellow-500 mr-2 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-700">
                    <span className="font-medium">Lưu ý:</span> Hệ thống sẽ tự
                    động cảnh báo khi lượng tồn kho của nguyên liệu xuống dưới
                    ngưỡng an toàn. Vui lòng cập nhật thông tin kho thường xuyên
                    để đảm bảo độ chính xác.
                  </p>
                </div>
              </div>
            </div>
          </>}
      </div>
    </div>;
};
export default MaterialInventoryModal;