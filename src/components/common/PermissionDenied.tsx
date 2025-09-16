import React from 'react';
import { ShieldAlertIcon, LockIcon, HomeIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
type PermissionDeniedProps = {
  message: string;
};
const PermissionDenied: React.FC<PermissionDeniedProps> = ({
  message
}) => {
  const {
    currentUser
  } = useUser();
  return <div className="flex flex-col items-center justify-center h-full p-6 bg-gray-50">
      <div className="bg-red-100 p-4 rounded-full mb-4">
        <ShieldAlertIcon className="h-12 w-12 text-red-500" />
      </div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">
        Quyền truy cập bị từ chối
      </h1>
      <p className="text-gray-600 mb-6 text-center max-w-md">{message}</p>
      <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
        <div className="flex items-center mb-4">
          <div className="bg-amber-100 p-2 rounded-full">
            <LockIcon className="h-5 w-5 text-amber-600" />
          </div>
          <h2 className="ml-3 text-lg font-medium text-gray-800">
            Bạn cần quyền truy cập cao hơn
          </h2>
        </div>
        <p className="text-gray-600 mb-4">
          Vui lòng liên hệ với quản trị viên hệ thống để được cấp quyền truy cập
          phù hợp hoặc quay lại trang chủ.
        </p>
        <Link to={currentUser ? '/dashboard' : '/'} className="flex items-center justify-center w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors">
          <HomeIcon className="h-4 w-4 mr-2" />
          Quay lại trang chủ
        </Link>
      </div>
    </div>;
};
export default PermissionDenied;