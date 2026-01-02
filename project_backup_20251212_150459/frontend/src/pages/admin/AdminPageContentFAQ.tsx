import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { useAdmin } from '../../contexts/AdminContext';
import { useToast } from '../../contexts/ToastContext';
import { FAQItem, PageHeader } from '../../types';
import Modal from '../../components/Modal';
import { uploadToCloudinary } from '../../utils/cloudinaryUploader';
import LoadingSpinner from '../../components/LoadingSpinner';
import { adminCreateFaqItem } from '../../services/apiService';

interface FAQPageContent {
  title: string;
  body: string;
  header: PageHeader;
  faqListSection: { title: string; backgroundImageUrl?: string };
  geminiSection?: { title: string; backgroundImageUrl?: string };
}

interface SectionEditState {
  title: string;
  backgroundImageUrl?: string;
  bgImageFile?: File | null;
  bgImagePreview?: string | null;
}

const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";
const smallSaveButton = "bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded text-sm";
const scrollableFormContainerStyle = "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";
const fileInputStyle = "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100";

const AdminPageContentFAQ: React.FC = () => {
  const { faqPageContent, faqItems, updateFAQPageContentAsAdmin, deleteFAQItemAsAdmin, isLoading: isAppContextLoading, refetchContent } = useAdmin();
  const { addToast } = useToast();

  const [editableFAQPageContent, setEditableFAQPageContent] = useState<FAQPageContent | null>(null);
  const [editableFAQItems, setEditableFAQItems] = useState<FAQItem[]>([]);
  const [newFaqItem, setNewFaqItem] = useState<FAQItem>({ id: '', question: '', answer: '', category: '', order: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<'faqListSection' | 'geminiSection' | null>(null);
  const [sectionForm, setSectionForm] = useState<SectionEditState>({ title: '' });
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (faqPageContent) {
      setEditableFAQPageContent({
        title: faqPageContent.title || 'FAQ',
        body: faqPageContent.body || 'Frequently Asked Questions',
        header: {
          title: faqPageContent.header?.title || 'FAQ',
          subtitle: faqPageContent.header?.subtitle || 'Answers to common questions about our services',
          backgroundImageUrl: faqPageContent.header?.backgroundImageUrl || '',
          backgroundVideoUrl: faqPageContent.header?.backgroundVideoUrl || ''
        },
        faqListSection: {
          title: faqPageContent.faqListSection?.title || 'Frequently Asked Questions',
          backgroundImageUrl: faqPageContent.faqListSection?.backgroundImageUrl || ''
        },
        geminiSection: faqPageContent.geminiSection || { title: 'AI Assistant', backgroundImageUrl: '' }
      });
    }
    setEditableFAQItems(faqItems || []);
  }, [faqPageContent, faqItems]);

  const handlePageContentChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.includes('header.')) {
      const headerField = name.split('.')[1];
      setEditableFAQPageContent(prev => prev ? ({
        ...prev,
        header: { ...prev.header, [headerField]: value }
      }) : prev);
    } else {
      setEditableFAQPageContent(prev => prev ? ({ ...prev, [name]: value }) : prev);
    }
  };

  const handleFaqItemChange = (index: number, field: keyof FAQItem, value: string | number) => {
    const updatedFaqItems = [...editableFAQItems];
    updatedFaqItems[index] = { ...updatedFaqItems[index], [field]: value };
    setEditableFAQItems(updatedFaqItems);
  };

  const handleNewFaqItemChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewFaqItem(prev => ({
      ...prev,
      [name]: name === 'order' ? parseInt(value) || 0 : value
    }));
  };

  const addFaqItem = async () => {
    if (!newFaqItem.question || !newFaqItem.answer) {
      setError('Question and answer are required');
      return;
    }
    try {
      console.log('📤 Sending POST /api/content/faq-items with payload:', {
        question: newFaqItem.question,
        answer: newFaqItem.answer,
        category: newFaqItem.category || 'General',
        order: newFaqItem.order || editableFAQItems.length
      });
      const response = await adminCreateFaqItem({
        question: newFaqItem.question,
        answer: newFaqItem.answer,
        category: newFaqItem.category || 'General',
        order: newFaqItem.order || editableFAQItems.length
      });
      console.log('📥 Response from POST /api/content/faq-items:', response);
      setEditableFAQItems([...editableFAQItems, response]);
      setNewFaqItem({ id: '', question: '', answer: '', category: '', order: 0 });
      setError(null);
      addToast('FAQ item added successfully', 'success');
    } catch (err: any) {
      const errorMessage = err.message || 'Unknown error';
      setError(`Failed to add FAQ item: ${errorMessage}`);
      console.error('❌ Error in addFaqItem:', err);
    }
  };

  const deleteFaqItem = async (faqId: string) => {
    if (window.confirm('Are you sure you want to delete this FAQ item?')) {
      try {
        await deleteFAQItemAsAdmin(faqId);
        setEditableFAQItems(editableFAQItems.filter(item => item.id !== faqId));
        addToast('FAQ item deleted successfully', 'success');
      } catch (err) {
        setError('Failed to delete FAQ item');
        console.error(err);
      }
    }
  };

  const handleSectionEdit = (sectionName: 'faqListSection' | 'geminiSection') => {
    if (!editableFAQPageContent) return;
    const sectionData = editableFAQPageContent[sectionName];
    setEditingSection(sectionName);
    setSectionForm({
      title: sectionData.title,
      backgroundImageUrl: sectionData.backgroundImageUrl,
      bgImagePreview: sectionData.backgroundImageUrl,
      bgImageFile: null
    });
    setIsModalOpen(true);
  };

  const handleSectionFormChange = (e: ChangeEvent<HTMLInputElement>) => {
    console.log(`📝 FAQ Section Form Change: Updating ${editingSection} field ${e.target.name} to ${e.target.value}`);
    setSectionForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSectionFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      addToast(`Image too large (max ${MAX_IMAGE_SIZE_MB}MB)`, 'error');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setSectionForm(prev => ({ ...prev, bgImageFile: file, bgImagePreview: reader.result as string, backgroundImageUrl: '' }));
    };
    reader.readAsDataURL(file);
  };

  const handleSectionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingSection || !editableFAQPageContent) return;
    setIsUploading(true);
    let finalImageUrl = sectionForm.backgroundImageUrl;
    try {
      if (sectionForm.bgImageFile) {
        console.log(`📤 FAQ Section: Uploading background image for ${editingSection}`);
        finalImageUrl = await uploadToCloudinary(sectionForm.bgImageFile, 'image');
        console.log(`📥 FAQ Section: Uploaded image URL for ${editingSection}: ${finalImageUrl}`);
      }
      const updatedContent = {
        ...editableFAQPageContent,
        [editingSection]: {
          ...editableFAQPageContent[editingSection],
          title: sectionForm.title,
          backgroundImageUrl: finalImageUrl
        }
      };
      console.log(`📝 FAQ Section: Updating ${editingSection} with:`, { title: sectionForm.title, backgroundImageUrl: finalImageUrl });
      setEditableFAQPageContent(updatedContent);
      setIsModalOpen(false);
      addToast('Section updated locally. Save the page to persist changes.', 'info');
    } catch (error: any) {
      addToast(`Background upload failed: ${error.message}`, 'error');
      console.error(`❌ FAQ Section: Error updating ${editingSection}:`, error);
    } finally {
      setIsUploading(false);
    }
  };

  const saveFAQPageContent = async () => {
    if (!editableFAQPageContent) return;
    setIsUploading(true);
    try {
      console.log('📤 Sending PUT /api/content/faq with payload:', { content: editableFAQPageContent });
      const response = await updateFAQPageContentAsAdmin(editableFAQPageContent);
      console.log('📥 Response from PUT /api/content/faq:', response);
      await refetchContent(); // Refresh ContentContext to fetch updated FAQ content
      console.log('📝 FAQ Content: refetchContent called after PUT /api/content/faq');
      addToast('FAQ page content updated successfully', 'success');
    } catch (err: any) {
      const errorMessage = err.message || 'Unknown error';
      setError(`Failed to update FAQ page content: ${errorMessage}`);
      console.error('❌ Error in saveFAQPageContent:', err);
    } finally {
      setIsUploading(false);
    }
  };

  if (isAppContextLoading && !faqPageContent) {
    return <LoadingSpinner />;
  }
  if (!editableFAQPageContent) {
    return <p>FAQ Page content not available or failed to load.</p>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Manage FAQ Content</h1>
      {error && <div className="text-red-600 mb-4">{error}</div>}
      <div className="space-y-4">
        <div className="p-3 border rounded">
          <h3 className="font-medium">Page Metadata</h3>
          <div className="space-y-2">
            <div>
              <label className={labelStyle}>Page Title</label>
              <input
                type="text"
                name="title"
                value={editableFAQPageContent.title}
                onChange={handlePageContentChange}
                className={inputStyle}
              />
            </div>
            <div>
              <label className={labelStyle}>Page Body</label>
              <textarea
                name="body"
                value={editableFAQPageContent.body}
                onChange={handlePageContentChange}
                className={inputStyle}
                rows={4}
              />
            </div>
            <div>
              <label className={labelStyle}>Header Title</label>
              <input
                type="text"
                name="header.title"
                value={editableFAQPageContent.header.title}
                onChange={handlePageContentChange}
                className={inputStyle}
              />
            </div>
            <div>
              <label className={labelStyle}>Header Subtitle</label>
              <input
                type="text"
                name="header.subtitle"
                value={editableFAQPageContent.header.subtitle}
                onChange={handlePageContentChange}
                className={inputStyle}
              />
            </div>
            <div>
              <label className={labelStyle}>Header Background Image URL</label>
              <input
                type="text"
                name="header.backgroundImageUrl"
                value={editableFAQPageContent.header.backgroundImageUrl}
                onChange={handlePageContentChange}
                className={inputStyle}
              />
            </div>
            <div>
              <label className={labelStyle}>Header Background Video URL</label>
              <input
                type="text"
                name="header.backgroundVideoUrl"
                value={editableFAQPageContent.header.backgroundVideoUrl}
                onChange={handlePageContentChange}
                className={inputStyle}
              />
            </div>
          </div>
        </div>

        <div className="p-3 border rounded">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">FAQ List Section</h3>
            <button onClick={() => handleSectionEdit('faqListSection')} className={editButtonStyle}>
              Edit
            </button>
          </div>
          <p className="text-xs">Title: {editableFAQPageContent.faqListSection.title}</p>
        </div>

        <div className="p-3 border rounded">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">AI Assistant Section</h3>
            <button onClick={() => handleSectionEdit('geminiSection')} className={editButtonStyle}>
              Edit
            </button>
          </div>
          <p className="text-xs">Title: {editableFAQPageContent.geminiSection?.title || 'AI Assistant'}</p>
        </div>

        <div className="p-3 border rounded">
          <h3 className="font-medium">FAQ Items</h3>
          <div className="space-y-2">
            {editableFAQItems.sort((a, b) => a.order - b.order).map((faq, index) => (
              <div key={faq.id} className="p-3 border rounded-md bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => handleFaqItemChange(index, 'question', e.target.value)}
                      className={inputStyle}
                      placeholder="Question"
                    />
                    <textarea
                      value={faq.answer}
                      onChange={(e) => handleFaqItemChange(index, 'answer', e.target.value)}
                      className={inputStyle}
                      rows={3}
                      placeholder="Answer"
                    />
                    <input
                      type="text"
                      value={faq.category}
                      onChange={(e) => handleFaqItemChange(index, 'category', e.target.value)}
                      className={inputStyle}
                      placeholder="Category"
                    />
                    <input
                      type="number"
                      value={faq.order}
                      onChange={(e) => handleFaqItemChange(index, 'order', parseInt(e.target.value))}
                      className={inputStyle}
                      placeholder="Order"
                    />
                  </div>
                  <button onClick={() => deleteFaqItem(faq.id)} className={deleteButtonStyle}>Delete</button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <h4 className="font-medium">Add New FAQ Item</h4>
            <input
              type="text"
              name="question"
              value={newFaqItem.question}
              onChange={handleNewFaqItemChange}
              className={inputStyle}
              placeholder="Question"
            />
            <textarea
              name="answer"
              value={newFaqItem.answer}
              onChange={handleNewFaqItemChange}
              className={inputStyle}
              rows={3}
              placeholder="Answer"
            />
            <input
              type="text"
              name="category"
              value={newFaqItem.category}
              onChange={handleNewFaqItemChange}
              className={inputStyle}
              placeholder="Category"
            />
            <input
              type="number"
              name="order"
              value={newFaqItem.order}
              onChange={handleNewFaqItemChange}
              className={inputStyle}
              placeholder="Order"
            />
            <button onClick={addFaqItem} className={buttonStyle}>Add FAQ Item</button>
          </div>
        </div>

        <button onClick={saveFAQPageContent} className={smallSaveButton} disabled={isUploading}>
          {isUploading ? 'Saving...' : 'Save FAQ Page Content'}
        </button>
      </div>

      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Edit ${editingSection === 'faqListSection' ? 'FAQ List' : 'AI Assistant'} Section`} maxWidthClass="max-w-lg">
          <form onSubmit={handleSectionSubmit} className={`${scrollableFormContainerStyle} space-y-3`}>
            <div>
              <label htmlFor="section-title" className={labelStyle}>Section Title</label>
              <input type="text" id="section-title" name="title" value={sectionForm.title} onChange={handleSectionFormChange} className={inputStyle} />
            </div>
            <div>
              <label className={labelStyle}>Background Image (optional)</label>
              <input type="file" accept="image/*" onChange={handleSectionFileChange} className={fileInputStyle} />
              {sectionForm.bgImagePreview && <img src={sectionForm.bgImagePreview} alt="preview" className="h-20 w-auto my-1 rounded" />}
            </div>
            <button type="submit" className={`${buttonStyle} w-full`} disabled={isUploading}>
              {isUploading ? 'Uploading...' : 'Save Section'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AdminPageContentFAQ;
