/**
 * Beautiful Modal Component
 * Hamere Market Themed
 */

import { X } from 'lucide-react';
import { ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Modal = ({ isOpen, onClose, title, children, size = 'md' }: ModalProps) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizeClasses[size]} transform transition-all`}
          style={{ border: '1px solid rgba(200, 159, 106, 0.2)' }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b rounded-t-2xl"
            style={{
              backgroundColor: '#FFF8E7',
              borderBottomColor: 'rgba(200, 159, 106, 0.2)',
            }}
          >
            <h3 className="text-xl font-bold" style={{ color: '#5E3A1C' }}>
              {title}
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg transition-all hover:bg-white hover:shadow-md"
              style={{ color: '#C89F6A' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;

