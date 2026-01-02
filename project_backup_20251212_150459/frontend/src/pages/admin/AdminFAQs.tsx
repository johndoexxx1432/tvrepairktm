import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAdmin } from '../../contexts/AdminContext';
import { FAQItem } from '../../types';
import AdminFAQFormModal from './components/AdminFAQFormModal';

// Common Styles
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";

const AdminFAQs: React.FC = () => {
  const { faqItems, deleteFAQItemAsAdmin } = useAdmin();

  const [isFAQModalOpen, setIsFAQModalOpen] = useState(false);
  const [currentFAQToEdit, setCurrentFAQToEdit] = useState<FAQItem | null>(null);

  const openFAQModal = (faq?: FAQItem) => {
    setCurrentFAQToEdit(faq || null);
    setIsFAQModalOpen(true);
  };

  const closeModal = () => {
    setCurrentFAQToEdit(null);
    setIsFAQModalOpen(false);
  };

  const handleDeleteFAQ = async (faqId: string) => {
    if (window.confirm("Are you sure you want to delete this FAQ item?")) {
      await deleteFAQItemAsAdmin(faqId);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">FAQ Items</h2>
        <button onClick={() => openFAQModal()} className={buttonStyle}>
          Add New FAQ
        </button>
      </div>
      <div className="space-y-2">
        {faqItems.sort((a, b) => a.order - b.order).map(faq => (
          <div key={faq.id} className="p-3 border rounded-md bg-gray-50">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-medium text-sm">{faq.question} (Order: {faq.order})</h4>
                <p className="text-xs text-gray-600">{faq.answer.substring(0, 100)}...</p>
                <p className="text-xs text-gray-500">Category: {faq.category || 'General'}</p>
              </div>
              <div className="space-x-2 flex-shrink-0">
                <button onClick={() => openFAQModal(faq)} className={editButtonStyle}>Edit</button>
                <button onClick={() => handleDeleteFAQ(faq.id)} className={deleteButtonStyle}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminFAQFormModal 
        isOpen={isFAQModalOpen}
        onClose={closeModal}
        editingFAQ={currentFAQToEdit}
        onSubmitSuccess={closeModal}
      />
    </div>
  );
};

export default AdminFAQs;
