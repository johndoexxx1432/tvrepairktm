import React, { useEffect, useState, useCallback, useContext, createContext } from "react";




interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidthClass?: string; // Added prop for configurable max-width
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, maxWidthClass }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-lg shadow-xl p-6 w-full ${maxWidthClass || 'max-w-md'} transform transition-all`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>
        {/* Children are now directly rendered; scrolling will be handled by child content */}
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Modal;