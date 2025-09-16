import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { PackageIcon, LockIcon, UserIcon } from 'lucide-react';
type LoginProps = {
  onLogin: (username: string, password: string, role: string) => any;
  isAuthenticated: boolean;
};
const Login: React.FC<LoginProps> = ({
  onLogin,
  isAuthenticated
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const {
    setCurrentUser,
    setRole: setUserRole
  } = useUser();
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Vui lòng nhập tên đăng nhập và mật khẩu');
      return;
    }
    try {
      const user = onLogin(username, password, role);
      setCurrentUser(user);
      setUserRole(role);
      navigate('/');
    } catch (err) {
      setError('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    }
  };
  return <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center">
            <div className="bg-indigo-600 p-3 rounded-full">
              <PackageIcon className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mt-4 text-gray-800">
            Đăng Nhập Hệ Thống
          </h2>
          <p className="text-gray-600">Quản lý kho sản xuất phân bón</p>
        </div>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
              Tên đăng nhập
            </label>
            <div className="relative">
              <div className="absolute left-3 top-3 text-gray-400">
                <UserIcon className="h-5 w-5" />
              </div>
              <input id="username" type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập tên đăng nhập" />
            </div>
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
              Mật khẩu
            </label>
            <div className="relative">
              <div className="absolute left-3 top-3 text-gray-400">
                <LockIcon className="h-5 w-5" />
              </div>
              <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập mật khẩu" />
            </div>
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="role">
              Vai trò
            </label>
            <select id="role" value={role} onChange={e => setRole(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="admin">Quản trị viên</option>
              <option value="warehouse">Nhân viên kho</option>
              <option value="team_leader">Tổ trưởng</option>
              <option value="sales">Nhân viên kinh doanh</option>
            </select>
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 transition-colors">
            Đăng Nhập
          </button>
        </form>
        <div className="mt-4 text-center">
          <a href="#" className="text-sm text-indigo-600 hover:underline">
            Quên mật khẩu?
          </a>
        </div>
      </div>
    </div>;
};
export default Login;