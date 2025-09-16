import React, { useEffect, useState, Component } from 'react';
import { XIcon, PlusIcon, TrashIcon, SaveIcon } from 'lucide-react';
type Component = {
  name: string;
  percentage: number;
  amount: string;
};
type Formula = {
  id: string;
  name: string;
  components: Component[];
  productionRate: string;
  status: string;
};
type FormulaConfigModalProps = {
  onClose: () => void;
  onSave: (formula: Formula) => void;
  selectedMachine?: any;
  formulas?: Formula[];
};
const FormulaConfigModal: React.FC<FormulaConfigModalProps> = ({
  onClose,
  onSave,
  selectedMachine,
  formulas = []
}) => {
  const [selectedFormulaId, setSelectedFormulaId] = useState('');
  const [formulaName, setFormulaName] = useState('');
  const [components, setComponents] = useState<Component[]>([{
    name: 'Ure',
    percentage: 34.5,
    amount: '862.5 kg/mẻ'
  }, {
    name: 'DAP',
    percentage: 34.8,
    amount: '870 kg/mẻ'
  }, {
    name: 'KCl',
    percentage: 13.2,
    amount: '330 kg/mẻ'
  }, {
    name: 'Phụ gia',
    percentage: 17.5,
    amount: '437.5 kg/mẻ'
  }]);
  const [productionRate, setProductionRate] = useState('15 tấn/ca');
  const [mixingTime, setMixingTime] = useState('15');
  const [rpm, setRpm] = useState('30');
  const [temperature, setTemperature] = useState('65');
  const [humidity, setHumidity] = useState('45');
  const [isValid, setIsValid] = useState(true);
  const [validationMessage, setValidationMessage] = useState('');
  const [isNewFormula, setIsNewFormula] = useState(true);
  useEffect(() => {
    // If there's a selected formula, load its data
    if (selectedFormulaId && formulas.length > 0) {
      const selectedFormula = formulas.find(f => f.id === selectedFormulaId);
      if (selectedFormula) {
        setFormulaName(selectedFormula.name);
        setComponents(selectedFormula.components);
        setProductionRate(selectedFormula.productionRate);
        setIsNewFormula(false);
      }
    }
  }, [selectedFormulaId, formulas]);
  // Calculate total percentage
  const totalPercentage = components.reduce((sum, component) => sum + component.percentage, 0);
  // Validate formula
  useEffect(() => {
    if (Math.abs(totalPercentage - 100) > 0.1) {
      setIsValid(false);
      setValidationMessage(`Tổng tỷ lệ (${totalPercentage.toFixed(1)}%) phải bằng 100%`);
    } else if (!formulaName.trim()) {
      setIsValid(false);
      setValidationMessage('Vui lòng nhập tên công thức');
    } else {
      setIsValid(true);
      setValidationMessage('');
    }
  }, [components, formulaName, totalPercentage]);
  const handleAddComponent = () => {
    setComponents([...components, {
      name: '',
      percentage: 0,
      amount: '0 kg/mẻ'
    }]);
  };
  const handleRemoveComponent = (index: number) => {
    setComponents(components.filter((_, i) => i !== index));
  };
  const handleComponentChange = (index: number, field: keyof Component, value: string | number) => {
    const newComponents = [...components];
    if (field === 'percentage') {
      const numValue = parseFloat(value as string);
      newComponents[index].percentage = numValue;
      // Calculate amount based on percentage (assuming 2500 kg batch)
      const amount = numValue / 100 * 2500;
      newComponents[index].amount = `${amount.toFixed(1)} kg/mẻ`;
    } else {
      newComponents[index][field] = value as never;
    }
    setComponents(newComponents);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    // Create formula ID from name if it's a new formula
    const formulaId = isNewFormula ? formulaName.replace(/\s+/g, '-').toUpperCase() : selectedFormulaId;
    const formula: Formula = {
      id: formulaId,
      name: formulaName,
      components,
      productionRate,
      status: 'active'
    };
    onSave(formula);
  };
  const handleSelectExistingFormula = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const formulaId = e.target.value;
    setSelectedFormulaId(formulaId);
  };
  const handleCreateNewFormula = () => {
    setSelectedFormulaId('');
    setFormulaName('');
    setComponents([{
      name: 'Ure',
      percentage: 34.5,
      amount: '862.5 kg/mẻ'
    }, {
      name: 'DAP',
      percentage: 34.8,
      amount: '870 kg/mẻ'
    }, {
      name: 'KCl',
      percentage: 13.2,
      amount: '330 kg/mẻ'
    }, {
      name: 'Phụ gia',
      percentage: 17.5,
      amount: '437.5 kg/mẻ'
    }]);
    setProductionRate('15 tấn/ca');
    setIsNewFormula(true);
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center bg-blue-500 text-white rounded-t-lg">
          <h2 className="text-lg font-semibold flex items-center">
            <span className="text-2xl mr-2">🧪</span>
            {isNewFormula ? 'Tạo công thức mới' : 'Chỉnh sửa công thức'}{' '}
            {selectedMachine ? `- ${selectedMachine.name}` : ''}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          {/* Formula selection */}
          <div className="mb-6 flex items-center space-x-4">
            <div className="flex-grow">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Chọn công thức có sẵn
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={selectedFormulaId} onChange={handleSelectExistingFormula}>
                <option value="">-- Chọn công thức --</option>
                {formulas.map(formula => <option key={formula.id} value={formula.id}>
                    {formula.name}
                  </option>)}
              </select>
            </div>
            <div className="pt-6">
              <button type="button" onClick={handleCreateNewFormula} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                Tạo mới
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Basic info */}
            <div className="mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên công thức <span className="text-red-500">*</span>
                  </label>
                  <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={formulaName} onChange={e => setFormulaName(e.target.value)} placeholder="NPK 16-16-8" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Công suất sản xuất
                  </label>
                  <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={productionRate} onChange={e => setProductionRate(e.target.value)} placeholder="15 tấn/ca" />
                </div>
              </div>
            </div>

            {/* Components table */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-700 mb-2 flex justify-between items-center">
                <span>Thành phần dinh dưỡng</span>
                <div className="flex items-center">
                  <span className="text-sm font-normal text-gray-500 mr-2">
                    Tổng:{' '}
                    <span className={Math.abs(totalPercentage - 100) <= 0.1 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                      {totalPercentage.toFixed(1)}%
                    </span>
                  </span>
                  <button type="button" onClick={handleAddComponent} className="text-blue-600 hover:bg-blue-50 p-1 rounded">
                    <PlusIcon className="h-5 w-5" />
                  </button>
                </div>
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thành phần
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tỷ lệ (%)
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Khối lượng (mẻ 2.5 tấn)
                      </th>
                      <th scope="col" className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {components.map((component, index) => <tr key={index}>
                        <td className="px-4 py-2">
                          <input type="text" className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" value={component.name} onChange={e => handleComponentChange(index, 'name', e.target.value)} required />
                        </td>
                        <td className="px-4 py-2">
                          <input type="number" step="0.1" min="0" max="100" className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" value={component.percentage} onChange={e => handleComponentChange(index, 'percentage', e.target.value)} required />
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-600">
                          {component.amount}
                        </td>
                        <td className="px-4 py-2 text-right">
                          {index > 0 && <button type="button" onClick={() => handleRemoveComponent(index)} className="text-red-500 hover:text-red-700">
                              <TrashIcon className="h-4 w-4" />
                            </button>}
                        </td>
                      </tr>)}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Machine parameters */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-700 mb-2">Thông số máy</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Thời gian trộn (phút)
                  </label>
                  <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={mixingTime} onChange={e => setMixingTime(e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tốc độ (RPM)
                  </label>
                  <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={rpm} onChange={e => setRpm(e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nhiệt độ (°C)
                  </label>
                  <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={temperature} onChange={e => setTemperature(e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Độ ẩm (%)
                  </label>
                  <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={humidity} onChange={e => setHumidity(e.target.value)} required />
                </div>
              </div>
            </div>

            {/* Additional components */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vi lượng & Phụ gia bổ sung
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2">
                <option value="">Chọn phụ gia...</option>
                <option value="bentonite">Bentonite</option>
                <option value="coating">Coating</option>
                <option value="color">Chất màu</option>
                <option value="zinc">Kẽm (Zn)</option>
                <option value="boron">Bo (B)</option>
                <option value="sulfur">Lưu huỳnh (S)</option>
                <option value="magnesium">Magiê (Mg)</option>
                <option value="calcium">Canxi (Ca)</option>
              </select>
              <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" rows={2} placeholder="Thêm mô tả về phụ gia bổ sung..."></textarea>
            </div>

            {/* Validation message */}
            <div className="mb-6">
              {isValid ? <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm text-green-700">
                    Công thức hợp lệ. Tỷ lệ thành phần đã cân đối.
                  </p>
                </div> : <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-700">{validationMessage}</p>
                </div>}
            </div>

            {/* Action buttons */}
            <div className="flex space-x-2 mt-6">
              <button type="submit" className="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center justify-center" disabled={!isValid}>
                <SaveIcon className="h-4 w-4 mr-2" />
                {isNewFormula ? 'Tạo công thức' : 'Cập nhật công thức'}
              </button>
              <button type="button" onClick={onClose} className="flex-1 bg-white border border-gray-300 px-4 py-2 rounded text-gray-700 hover:bg-gray-50">
                Hủy
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>;
};
export default FormulaConfigModal;