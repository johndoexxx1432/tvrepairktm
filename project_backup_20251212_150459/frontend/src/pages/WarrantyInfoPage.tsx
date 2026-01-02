import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { useContent } from '../contexts/ContentContext';
import LoadingSpinner from '../components/LoadingSpinner';

const WarrantyInfoPage: React.FC = () => {
  const { warrantyInfoContent, isLoading } = useContent();

  const createMarkup = (htmlContent: string) => {
    const sanitizedContent = htmlContent.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    return { __html: sanitizedContent };
  };

  if (isLoading && !warrantyInfoContent) {
    return <LoadingSpinner />;
  }

  if (!warrantyInfoContent) {
    return (
      <div className="container mx-auto py-12 px-4 policy-content-page">
        <div className="prose max-w-3xl mx-auto">
           <h1>Warranty Information</h1>
          <p>Content for Warranty Information is currently unavailable. Please check back later.</p>
        </div>
      </div>
    );
  }
  
  const { pageTitle, content, lastUpdated } = warrantyInfoContent;

  return (
    <div className="bg-white py-12 px-4 sm:px-6 lg:px-8 policy-content-page">
      <div className="container mx-auto max-w-3xl prose">
        <h1>{pageTitle}</h1>
         <p className="effective-date-text">
          Last Updated: {new Date(lastUpdated).toLocaleDateString()} 
        </p>
        
        <div dangerouslySetInnerHTML={createMarkup(content)} />

      </div>
    </div>
  );
};

export default WarrantyInfoPage;
