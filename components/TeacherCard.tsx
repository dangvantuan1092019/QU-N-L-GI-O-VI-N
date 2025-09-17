
import React from 'react';
import { Teacher } from '../types';
import { PencilIcon, TrashIcon, UserPlusIcon, KeyIcon } from './Icons';

interface TeacherCardProps {
  teacher: Teacher;
  onEdit: () => void;
  onDelete: () => void;
  onCreateAccount: () => void;
  onResetPassword: () => void;
  isSelected: boolean;
  onToggleSelection: () => void;
}

const TeacherCard: React.FC<TeacherCardProps> = ({ teacher, onEdit, onDelete, onCreateAccount, onResetPassword, isSelected, onToggleSelection }) => {
  return (
    <div className={`relative bg-white rounded-xl shadow-lg border transition-all duration-200 ${isSelected ? 'border-sky-500 ring-2 ring-sky-500' : 'border-gray-200'}`}>
      <div className="p-6 flex flex-col justify-between h-full">
        <div>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                    <img 
                        src={teacher.avatar || `https://ui-avatars.com/api/?name=${teacher.fullName.replace(/\s/g, "+")}&background=0D8ABC&color=fff`} 
                        alt={teacher.fullName}
                        className="h-16 w-16 rounded-full object-cover border-2 border-sky-100 flex-shrink-0"
                    />
                    <div className="min-w-0">
                        <h3 className="text-xl font-bold text-sky-800 truncate" title={teacher.fullName}>{teacher.fullName}</h3>
                        <p className="text-sm text-gray-500">Giới tính: {teacher.gender}</p>
                        <p className="text-sm text-gray-500">Sinh ngày: {teacher.dateOfBirth}</p>
                    </div>
                </div>
                <input 
                    type="checkbox"
                    className="h-5 w-5 rounded border-gray-300 text-sky-600 focus:ring-sky-500 cursor-pointer ml-2 flex-shrink-0"
                    checked={isSelected}
                    onChange={onToggleSelection}
                    aria-label={`Chọn ${teacher.fullName}`}
                />
            </div>

            <div className="mt-4 space-y-2 border-t pt-4">
              <p className="text-sm text-gray-700"><strong>SĐT:</strong> {teacher.phoneNumber}</p>
              <p className="text-sm text-gray-700 truncate" title={teacher.email}><strong>Email:</strong> {teacher.email || 'N/A'}</p>
              <p className="text-sm text-gray-700"><strong>Mã ĐD:</strong> {teacher.personalId}</p>
            </div>
        </div>

        <div className="mt-6 flex justify-between items-center border-t pt-4">
            {/* Left side: Account status and actions */}
            <div className="flex items-center gap-3">
                {teacher.userId ? (
                    <>
                        <span className="text-sm text-green-600 font-medium">✓ Đã có tài khoản</span>
                        <button 
                            onClick={onResetPassword} 
                            className="flex items-center gap-1.5 bg-yellow-100 text-yellow-800 text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-yellow-200 transition-colors" 
                            aria-label={`Đặt lại mật khẩu cho ${teacher.fullName}`} 
                            title="Đặt lại mật khẩu"
                        >
                            <KeyIcon />
                            <span>Đặt lại</span>
                        </button>
                    </>
                ) : (
                    <button 
                        onClick={onCreateAccount} 
                        className="flex items-center gap-2 bg-amber-100 text-amber-800 text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-200 transition-colors" 
                        aria-label={`Tạo tài khoản cho ${teacher.fullName}`} 
                        title="Tạo tài khoản"
                    >
                        <UserPlusIcon />
                        <span>Tạo tài khoản</span>
                    </button>
                )}
            </div>
            {/* Right side: Edit/Delete actions */}
            <div className="flex items-center space-x-1">
                <button onClick={onEdit} className="p-2 text-gray-500 hover:text-sky-600 transition-colors" aria-label={`Chỉnh sửa ${teacher.fullName}`} title="Chỉnh sửa">
                    <PencilIcon />
                </button>
                <button onClick={onDelete} className="p-2 text-gray-500 hover:text-red-600 transition-colors" aria-label={`Xóa ${teacher.fullName}`} title="Xóa">
                    <TrashIcon />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherCard;
