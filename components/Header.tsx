
import React from 'react';
import { User } from '../types';

interface HeaderProps {
  currentUser: User | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLogout }) => {
  return (
    <header className="bg-sky-800 text-white shadow-md">
      <div className="container mx-auto flex items-center justify-between p-4">
        <h1 className="text-xl sm:text-2xl font-bold tracking-wider">
          QUẢN LÝ GIÁO VIÊN TRƯỜNG THCS VỌNG ĐÔNG
        </h1>
        {currentUser && (
          <div className="flex items-center space-x-4">
            <span className="hidden sm:inline">Chào, {currentUser.username}</span>
            <button
              onClick={onLogout}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
            >
              Đăng xuất
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
