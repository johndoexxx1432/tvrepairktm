import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import Modal from './Modal';
import { getImageHistory } from '../services/imageHistoryService';

interface ImageHistoryPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}

const ImageHistoryPicker: React.FC<ImageHistoryPickerProps> = ({ isOpen, onClose, onSelect }) => {
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setHistory(getImageHistory());
    }
  }, [isOpen]);

  const handleSelect = (url: string) => {
    onSelect(url);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Select from Recent Images" maxWidthClass="max-w-4xl">
      <div className="max-h-[70vh] overflow-y-auto">
        {history.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 p-2">
            {history.map((url, index) => (
              <button
                key={index}
                onClick={() => handleSelect(url)}
                className="aspect-square bg-gray-100 rounded-md overflow-hidden group focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <img
                  src={url}
                  alt={`Recent image ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-110"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">No recent images found. Upload new images to see them here.</p>
        )}
      </div>
    </Modal>
  );
};

export default ImageHistoryPicker;
