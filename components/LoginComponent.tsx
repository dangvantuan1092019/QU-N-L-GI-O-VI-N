import React, { useState } from 'react';
import { User } from '../types';
import { storageService } from '../services/storageService';

interface LoginComponentProps {
  onLogin: (user: User) => void;
}

const LoginComponent: React.FC<LoginComponentProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users = storageService.get<User[]>('users', []);
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
      // Omit password from the user object before passing it up
      const { password, ...userToLogin } = user;
      onLogin(userToLogin as User);
    } else {
      setError('Tên đăng nhập hoặc mật khẩu không đúng.');
    }
  };

  return (
    <div className="flex items-center justify-center pt-16">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-sky-200">
        <h2 className="text-3xl font-bold text-center text-sky-800 mb-6">Đăng nhập</h2>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
              Tên đăng nhập
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="password"className="block text-sm font-medium text-gray-700">
              Mật khẩu
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition duration-200"
            >
              Đăng nhập
            </button>
          </div>
        </form>
        <div className="mt-6 p-4 bg-sky-50 border border-sky-200 rounded-lg">
            <h3 className="text-sm font-semibold text-sky-800">Thông tin đăng nhập Admin (Để kiểm thử)</h3>
            <p className="text-sm text-sky-700 mt-1">
                <strong>Tên đăng nhập:</strong> admin_vongdong
            </p>
            <p className="text-sm text-sky-700">
                <strong>Mật khẩu:</strong> admin@123
            </p>
        </div>
      </div>
    </div>
  );
};

export default LoginComponent;