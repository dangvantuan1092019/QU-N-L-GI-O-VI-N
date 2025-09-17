
import React, { useState } from 'react';
import { InformationCircleIcon, ClipboardIcon } from './Icons';

export interface NotificationModalProps {
  title: string;
  message: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onClose: () => void;
  credentials?: { username: string; password?: string };
}

const NotificationModal: React.FC<NotificationModalProps> = ({ title, message, confirmText, cancelText, onConfirm, onClose, credentials }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (credentials) {
            const textToCopy = `Tên đăng nhập: ${credentials.username}\nMật khẩu: ${credentials.password}`;
            navigator.clipboard.writeText(textToCopy).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
            });
        }
    };
    
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md transform transition-all">
        <div className="p-6">
            <div className="flex items-start space-x-4">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-sky-100">
                    <InformationCircleIcon />
                </div>
                <div className="mt-0 text-left flex-1">
                    <h3 className="text-lg leading-6 font-bold text-gray-900" id="modal-title">
                        {title}
                    </h3>
                    <div className="mt-2">
                        <p className="text-sm text-gray-600">
                            {message}
                        </p>
                    </div>
                </div>
            </div>

            {credentials && (
                <div className="mt-4 p-3 bg-gray-100 rounded-lg border border-gray-200">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-sm font-medium text-gray-800">Tên đăng nhập: <span className="font-mono bg-gray-200 px-1 rounded">{credentials.username}</span></p>
                            {credentials.password && <p className="text-sm font-medium text-gray-800 mt-1">Mật khẩu: <span className="font-mono bg-gray-200 px-1 rounded">{credentials.password}</span></p>}
                        </div>
                        <button onClick={handleCopy} className="flex items-center gap-2 text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-1 px-3 rounded-lg transition duration-200">
                            <ClipboardIcon/>
                            <span>{copied ? 'Đã chép!' : 'Chép'}</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
        <div className="bg-gray-50 px-6 py-3 flex flex-row-reverse gap-3">
            {onConfirm && (
                <button
                    type="button"
                    onClick={onConfirm}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-sky-600 text-base font-medium text-white hover:bg-sky-700 focus:outline-none sm:w-auto sm:text-sm"
                >
                    {confirmText || 'Confirm'}
                </button>
            )}
            <button
                type="button"
                onClick={onClose}
                className={`w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm ${!onConfirm ? 'bg-sky-600 text-white hover:bg-sky-700' : ''}`}
            >
                {onConfirm ? (cancelText || 'Cancel') : 'Đóng'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
