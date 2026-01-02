import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import ImageHistoryPicker from './ImageHistoryPicker';

interface ImageHistoryButtonProps {
    onSelect: (url: string) => void;
    className?: string;
}

const ImageHistoryButton: React.FC<ImageHistoryButtonProps> = ({ onSelect, className }) => {
    const [isPickerOpen, setIsPickerOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setIsPickerOpen(true)}
                className={className || "text-xs bg-gray-200 text-gray-700 hover:bg-gray-300 px-2 py-1 rounded-md"}
            >
                Choose from Recent
            </button>
            <ImageHistoryPicker
                isOpen={isPickerOpen}
                onClose={() => setIsPickerOpen(false)}
                onSelect={onSelect}
            />
        </>
    );
};

export default ImageHistoryButton;
