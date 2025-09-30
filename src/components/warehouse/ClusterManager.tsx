import React, { useState } from 'react';
import { XIcon, PlusIcon, TrashIcon, EditIcon, SaveIcon, CheckCircleIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import ConfirmModal from '../common/ConfirmModal';
type Cluster = {
  id: string;
  name: string;
  color: string;
  cells: number[];
};
type ClusterManagerProps = {
  clusters: Cluster[];
  onClose: () => void;
  onCreateCluster: (cluster: Omit<Cluster, 'cells'>) => void;
  onUpdateCluster: (cluster: Cluster) => void;
  onDeleteCluster: (clusterId: string) => void;
};
const ClusterManager: React.FC<ClusterManagerProps> = ({
  clusters,
  onClose,
  onCreateCluster,
  onUpdateCluster,
  onDeleteCluster
}) => {
  const {
    isButtonVisible
  } = usePermission();
  // If user doesn't have permission to see this form, don't render it
  if (!isButtonVisible('form_cluster_manager')) {
    return null;
  }
  const [editingCluster, setEditingCluster] = useState<string | null>(null);
  const [editedValues, setEditedValues] = useState<Record<string, {
    name: string;
    color: string;
  }>>({});
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmMessage, setConfirmMessage] = useState('');

  // Function to show confirm modal
  const showConfirm = (title: string, message: string, action: () => void) => {
    setConfirmTitle(title);
    setConfirmMessage(message);
    setConfirmAction(() => action);
    setShowConfirmModal(true);
  };

  // Function to handle confirm action
  const handleConfirm = () => {
    if (confirmAction) {
      confirmAction();
    }
    setShowConfirmModal(false);
    setConfirmAction(null);
  };

  const startEditing = (cluster: Cluster) => {
    if (!isButtonVisible('btn_cluster_manager_edit')) return;
    setEditingCluster(cluster.id);
    setEditedValues({
      ...editedValues,
      [cluster.id]: {
        name: cluster.name,
        color: cluster.color
      }
    });
  };
  const cancelEditing = () => {
    setEditingCluster(null);
  };
  const handleChange = (clusterId: string, field: string, value: string) => {
    setEditedValues({
      ...editedValues,
      [clusterId]: {
        ...editedValues[clusterId],
        [field]: value
      }
    });
  };
  const saveChanges = (cluster: Cluster) => {
    if (!isButtonVisible('btn_cluster_manager_save')) return;
    const updatedCluster = {
      ...cluster,
      name: editedValues[cluster.id].name,
      color: editedValues[cluster.id].color
    };
    onUpdateCluster(updatedCluster);
    setEditingCluster(null);
    // Show success message
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };
  const handleCreateCluster = () => {
    if (!isButtonVisible('btn_cluster_manager_add')) return;
    const clusterId = `cluster-${Date.now()}`;
    const newCluster = {
      id: clusterId,
      name: `Cụm mới ${clusters.length + 1}`,
      color: '#3b82f6'
    };
    onCreateCluster(newCluster);
  };
  const handleDeleteCluster = (clusterId: string) => {
    if (!isButtonVisible('btn_cluster_manager_delete')) return;
    const cluster = clusters.find(c => c.id === clusterId);
    showConfirm(
      'Xác nhận xóa cụm',
      `Bạn có chắc chắn muốn xóa cụm "${cluster?.name || 'này'}"? Hành động này không thể hoàn tác.`,
      () => onDeleteCluster(clusterId)
    );
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
        <div className="bg-purple-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold">Quản lý cụm</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="p-6">
          {/* Success message */}
          {showSuccessMessage && <div className="mb-4 bg-green-50 text-green-800 p-3 rounded-md flex items-center">
              <CheckCircleIcon className="h-5 w-5 mr-2 text-green-500" />
              Đã lưu thay đổi thành công!
            </div>}
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Danh sách cụm</h3>
            {isButtonVisible('btn_cluster_manager_add') && <button onClick={handleCreateCluster} className="bg-purple-600 text-white px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-purple-700">
                <PlusIcon className="h-4 w-4 mr-1" />
                Tạo cụm mới
              </button>}
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên cụm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Màu sắc
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Số ô
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {clusters.length === 0 ? <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                      Chưa có cụm nào được tạo
                    </td>
                  </tr> : clusters.map(cluster => <tr key={cluster.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {editingCluster === cluster.id ? <input type="text" className="border border-gray-300 rounded-md px-3 py-1 w-full" value={editedValues[cluster.id]?.name} onChange={e => handleChange(cluster.id, 'name', e.target.value)} /> : <span className="text-gray-900">{cluster.name}</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {editingCluster === cluster.id ? <div className="flex items-center">
                            <input type="color" className="h-8 w-8 rounded border border-gray-300 cursor-pointer" value={editedValues[cluster.id]?.color} onChange={e => handleChange(cluster.id, 'color', e.target.value)} />
                            <span className="ml-2 text-sm text-gray-500">
                              {editedValues[cluster.id]?.color}
                            </span>
                          </div> : <div className="flex items-center">
                            <div className="h-6 w-6 rounded" style={{
                      backgroundColor: cluster.color
                    }}></div>
                            <span className="ml-2 text-sm text-gray-500">
                              {cluster.color}
                            </span>
                          </div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs">
                          {cluster.cells.length} ô
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {editingCluster === cluster.id ? <div className="flex justify-end space-x-2">
                            <button onClick={() => saveChanges(cluster)} className="text-green-600 hover:text-green-900" title="Lưu">
                              <SaveIcon className="h-5 w-5" />
                            </button>
                            <button onClick={cancelEditing} className="text-gray-600 hover:text-gray-900" title="Hủy">
                              <XIcon className="h-5 w-5" />
                            </button>
                          </div> : <div className="flex justify-end space-x-2">
                            {isButtonVisible('btn_cluster_manager_edit') && <button onClick={() => startEditing(cluster)} className="text-indigo-600 hover:text-indigo-900" title="Sửa">
                                <EditIcon className="h-5 w-5" />
                              </button>}
                            {isButtonVisible('btn_cluster_manager_delete') && <button onClick={() => handleDeleteCluster(cluster.id)} className="text-red-600 hover:text-red-900" title="Xóa">
                                <TrashIcon className="h-5 w-5" />
                              </button>}
                          </div>}
                      </td>
                    </tr>)}
              </tbody>
            </table>
          </div>
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-md p-4 text-sm text-blue-800">
            <p>
              <strong>Lưu ý:</strong> Để thêm các ô vào cụm, hãy sử dụng tính
              năng chọn ô trên sơ đồ kho và chọn cụm tương ứng.
            </p>
          </div>
          <div className="flex justify-end space-x-3 mt-6">
            {isButtonVisible('btn_cluster_manager_cancel') && <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                Đóng
              </button>}
          </div>
        </div>
      </div>

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirm}
        title={confirmTitle}
        message={confirmMessage}
        confirmText="Xác nhận"
        cancelText="Hủy"
        type="danger"
      />
    </div>;
};
export default ClusterManager;