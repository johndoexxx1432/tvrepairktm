import React, { createContext, useContext, useEffect, useState, useCallback } from "react";





import { ToastMessage } from '../types';

interface ToastContextType {
  addToast: (message: string, type: ToastMessage['type']) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

interface ToastProviderProps {
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((message: string, type: ToastMessage['type']) => {
    const id = Math.random().toString(36).substr(2, 9);
    // Add new toast to the beginning of the array so it appears on top if multiple toasts are stacked
    setToasts(prevToasts => [{ id, message, type, visible: true }, ...prevToasts]);
    
    // Set timeout to remove the toast
    setTimeout(() => {
      setToasts(prevToasts => 
        prevToasts.map(toast => toast.id === id ? { ...toast, visible: false } : toast)
      );
      // Remove from DOM after transition
      setTimeout(() => {
        setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
      }, 300); // Matches transition duration
    }, 3000); // Toast visible for 3 seconds
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Container for toasts */}
      <div 
        aria-live="assertive" 
        className="fixed inset-0 bottom-4 sm:bottom-auto sm:top-auto sm:right-4 flex flex-col-reverse sm:flex-col items-center sm:items-end p-4 space-y-2 space-y-reverse sm:space-y-2 pointer-events-none z-[99999]"
      >
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`
              w-full max-w-sm sm:max-w-md px-4 py-3 rounded-md shadow-lg text-white pointer-events-auto
              transform transition-all duration-300 ease-in-out
              ${toast.visible ? 'opacity-100 translate-y-0 sm:translate-x-0' : 'opacity-0 translate-y-2 sm:translate-y-0 sm:translate-x-full'}
              ${toast.type === 'success' ? 'bg-green-500' : ''}
              ${toast.type === 'error' ? 'bg-red-500' : ''}
              ${toast.type === 'info' ? 'bg-blue-500' : ''}
              ${toast.type === 'warning' ? 'bg-yellow-500 text-gray-800' : ''}
            `}
            role="alert"
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};