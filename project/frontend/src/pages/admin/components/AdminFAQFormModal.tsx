import React, {
  useEffect,
  useState,
  useCallback,
  useContext,
  createContext,
} from "react";

import { FAQItem } from "../../../types";
import Modal from "../../../components/Modal";
import { useAdmin } from "@/contexts/AdminContext";
import {
  DraftRestoredNotice,
  usePersistentDraft,
} from "../../../utils/usePersistentDraft";

interface AdminFAQFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingFAQ: FAQItem | null;
  onSubmitSuccess: () => void;
}

const initialFAQFormData: Omit<FAQItem, "id"> = {
  question: "",
  answer: "",
  category: "",
  order: 0,
};

// Common Styles
const inputStyle =
  "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle =
  "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const scrollableFormContainerStyle =
  "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";

const AdminFAQFormModal: React.FC<AdminFAQFormModalProps> = ({
  isOpen,
  onClose,
  editingFAQ,
  onSubmitSuccess,
}) => {
  const { addFAQItemAsAdmin, updateFAQItemAsAdmin } = useAdmin();
  const [formData, setFormData] =
    useState<Omit<FAQItem, "id">>(initialFAQFormData);
  const [isLoading, setIsLoading] = useState(false);
  const faqDraft = usePersistentDraft(
    `admin:faq:${editingFAQ?.id || "new"}`,
    formData,
    setFormData,
    {
      enabled: isOpen,
      isEmpty: (draft) =>
        !draft.question.trim() &&
        !draft.answer.trim() &&
        !draft.category?.trim() &&
        Number(draft.order || 0) === 0,
    },
  );

  useEffect(() => {
    if (editingFAQ) {
      setFormData({
        question: editingFAQ.question,
        answer: editingFAQ.answer,
        category: editingFAQ.category || "",
        order: editingFAQ.order,
      });
    } else {
      setFormData(initialFAQFormData);
    }
  }, [editingFAQ, isOpen]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    let success = false;
    if (editingFAQ) {
      success = await updateFAQItemAsAdmin(editingFAQ.id, formData);
    } else {
      success = await addFAQItemAsAdmin(formData);
    }
    setIsLoading(false);
    if (success) {
      faqDraft.clearDraft();
      onSubmitSuccess();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingFAQ ? "Edit FAQ Item" : "Add New FAQ Item"}
      maxWidthClass="max-w-lg"
    >
      <form
        onSubmit={handleSubmit}
        className={`${scrollableFormContainerStyle} space-y-3`}
      >
        <DraftRestoredNotice
          restored={faqDraft.restored}
          onClear={faqDraft.clearDraft}
        />
        <div>
          <label htmlFor="faq-question" className={labelStyle}>
            Question
          </label>
          <textarea
            id="faq-question"
            name="question"
            value={formData.question}
            onChange={handleChange}
            required
            className={inputStyle}
            rows={2}
          />
        </div>
        <div>
          <label htmlFor="faq-answer" className={labelStyle}>
            Answer
          </label>
          <textarea
            id="faq-answer"
            name="answer"
            value={formData.answer}
            onChange={handleChange}
            required
            className={inputStyle}
            rows={4}
          />
        </div>
        <div>
          <label htmlFor="faq-category" className={labelStyle}>
            Category
          </label>
          <input
            type="text"
            id="faq-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={inputStyle}
          />
        </div>
        <div>
          <label htmlFor="faq-order" className={labelStyle}>
            Order
          </label>
          <input
            type="number"
            id="faq-order"
            name="order"
            value={formData.order}
            onChange={handleChange}
            required
            className={inputStyle}
          />
        </div>
        <button
          type="submit"
          className={`${buttonStyle} w-full mt-2`}
          disabled={isLoading}
        >
          {isLoading ? "Saving..." : editingFAQ ? "Save Changes" : "Add FAQ"}
        </button>
      </form>
    </Modal>
  );
};

export default AdminFAQFormModal;
