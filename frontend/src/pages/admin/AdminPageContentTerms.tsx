import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { useAdmin } from '../../contexts/AdminContext';
import { SimplePolicyContent } from '../../types';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

// Common Styles
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";

const AdminPageContentTerms: React.FC = () => {
  const { termsOfUseContent, updateTermsOfUseContentAsAdmin, isLoading: isAppContextLoading } = useAdmin();
  const { addToast } = useToast();
  const [content, setContent] = useState('');
  const [isLoadingForm, setIsLoadingForm] = useState(false);

  useEffect(() => {
    if (termsOfUseContent) {
      setContent(termsOfUseContent.content);
    }
  }, [termsOfUseContent]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!termsOfUseContent) {
      addToast("Content not loaded yet.", "error");
      return;
    }
    setIsLoadingForm(true);
    const updatedContentData: SimplePolicyContent = {
      ...termsOfUseContent,
      content: content,
      lastUpdated: new Date().toISOString()
    };
    await updateTermsOfUseContentAsAdmin(updatedContentData);
    setIsLoadingForm(false);
  };
  
  if (isAppContextLoading && !termsOfUseContent) {
    return <LoadingSpinner />;
  }

  if (!termsOfUseContent) {
    return <p>Terms of Use content not available or failed to load.</p>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-800">Manage Terms of Use</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="termsContent" className={labelStyle}>
            Terms of Use Content (Markdown/HTML is supported)
          </label>
          <textarea
            id="termsContent"
            name="termsContent"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={20}
            className={`${inputStyle} min-h-[400px]`}
            required
          />
          <p className="mt-1 text-xs text-gray-500">Last Updated: {new Date(termsOfUseContent.lastUpdated).toLocaleString()}</p>
        </div>
        <button type="submit" disabled={isLoadingForm || isAppContextLoading} className={buttonStyle}>
          {isLoadingForm ? 'Saving...' : 'Save Terms of Use'}
        </button>
      </form>
    </div>
  );
};

export default AdminPageContentTerms;
