import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { useAdmin } from '../../contexts/AdminContext';
import { useContent } from '../../contexts/ContentContext';
import { SimplePolicyContent } from '../../types';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

// Common Styles
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";

const AdminPageContentPrivacy: React.FC = () => {
  const { privacyPolicyContent, updatePrivacyPolicyContentAsAdmin, isLoading: isAppContextLoading } = useAdmin();
  const { addToast } = useToast();
  const [content, setContent] = useState('');
  const [isLoadingForm, setIsLoadingForm] = useState(false);

  useEffect(() => {
    if (privacyPolicyContent) {
      setContent(privacyPolicyContent.content);
    }
  }, [privacyPolicyContent]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!privacyPolicyContent) {
      addToast("Content not loaded yet.", "error");
      return;
    }
    setIsLoadingForm(true);
    const updatedContentData: SimplePolicyContent = {
      ...privacyPolicyContent,
      content: content,
      lastUpdated: new Date().toISOString() // Ensure lastUpdated is updated
    };
    await updatePrivacyPolicyContentAsAdmin(updatedContentData);
    setIsLoadingForm(false);
    // Toast is handled by adminAction in AppContext
  };

  if (isAppContextLoading && !privacyPolicyContent) {
    return <LoadingSpinner />;
  }

  if (!privacyPolicyContent) {
    return <p>Privacy Policy content not available or failed to load.</p>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-800">Manage Privacy Policy</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="privacyContent" className={labelStyle}>
            Privacy Policy Content (Markdown/HTML is supported)
          </label>
          <textarea
            id="privacyContent"
            name="privacyContent"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={20}
            className={`${inputStyle} min-h-[400px]`}
            required
          />
           <p className="mt-1 text-xs text-gray-500">Last Updated: {new Date(privacyPolicyContent.lastUpdated).toLocaleString()}</p>
        </div>
        <button type="submit" disabled={isLoadingForm || isAppContextLoading} className={buttonStyle}>
          {isLoadingForm ? 'Saving...' : 'Save Privacy Policy'}
        </button>
      </form>
    </div>
  );
};

export default AdminPageContentPrivacy;
