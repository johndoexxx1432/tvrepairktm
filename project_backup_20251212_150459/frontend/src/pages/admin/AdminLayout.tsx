import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAuth } from '../../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import LoadingSpinner from '../../components/LoadingSpinner';

import AdminUsers from './AdminUsers';
import AdminActivityLog from './AdminActivityLog';
import AdminRepairs from './AdminRepairs';
import AdminHeroSlides from './AdminHeroSlides';
import AdminBlogPosts from './AdminBlogPosts';
import AdminBlogComments from './AdminBlogComments';
import AdminFAQs from './AdminFAQs';
import AdminPageContentAbout from './AdminPageContentAbout';
import AdminPageContentFAQ from './AdminPageContentFAQ';
import AdminPageContentServices from './AdminPageContentServices';
import AdminPageContentWhyChooseUs from './AdminPageContentWhyChooseUs';
import AdminPageContentContact from './AdminPageContentContact';
import AdminPageContentPrivacy from './AdminPageContentPrivacy';
import AdminPageContentTerms from './AdminPageContentTerms';
import AdminPageContentWarranty from './AdminPageContentWarranty';
import AdminPageContentCareers from './AdminPageContentCareers';
import AdminAppSettings from './AdminAppSettings';
import AdminProducts from './AdminProducts';
import AdminReviews from './AdminReviews';
import AdminNewsletter from './AdminNewsletter';
import AdminEmails from './AdminEmails';
import AdminTopBarSettings from './AdminTopBarSettings';
import { useAdmin } from '../../contexts/AdminContext';


export type AdminTab = 
  | 'users' | 'activityLog' | 'repairs' | 'products' | 'heroSlides' 
  | 'blog' | 'blogComments' | 'faqs' | 'faqPageContent' 
  | 'aboutUs' | 'services' | 'whyChooseUs' | 'contact'
  | 'privacyPolicy' | 'termsOfUse' | 'warrantyInfo' | 'careers'
  | 'appSettings' | 'reviews' | 'newsletter' | 'emailCampaigns'
  | 'topBarSettings';

const getAdminTabs = () => ({
  alwaysVisible: [
    { key: 'users' as AdminTab, label: 'Users' },
    { key: 'activityLog' as AdminTab, label: 'Activity Log' },
    { key: 'appSettings' as AdminTab, label: 'App Settings' },
  ],
  dropdown: [
    { key: 'repairs' as AdminTab, label: 'Repairs', group: 'Operations' },
    { key: 'products' as AdminTab, label: 'Products', group: 'Operations' },
    { key: 'reviews' as AdminTab, label: 'Reviews', group: 'Moderation' },
    { key: 'newsletter' as AdminTab, label: 'Newsletter', group: 'Moderation' },
    { key: 'emailCampaigns' as AdminTab, label: 'Email Campaigns', group: 'Moderation' },
    { key: 'topBarSettings' as AdminTab, label: 'Top Bar', group: 'Global Content' },
    { key: 'heroSlides' as AdminTab, label: 'Hero Slides', group: 'Global Content' },
    { key: 'blog' as AdminTab, label: 'Blog Posts', group: 'Site Content' },
    { key: 'blogComments' as AdminTab, label: 'Blog Comments', group: 'Site Content' },
    { key: 'faqs' as AdminTab, label: 'FAQ Items', group: 'Site Content' },
    { key: 'aboutUs' as AdminTab, label: 'About Us Page', group: 'Page Management' },
    { key: 'faqPageContent' as AdminTab, label: 'FAQ Page', group: 'Page Management' },
    { key: 'services' as AdminTab, label: 'Services Page', group: 'Page Management' },
    { key: 'whyChooseUs' as AdminTab, label: 'Why Choose Us Page', group: 'Page Management' },
    { key: 'contact' as AdminTab, label: 'Contact Page', group: 'Page Management' },
    { key: 'privacyPolicy' as AdminTab, label: 'Privacy Policy', group: 'Legal & Static Pages' },
    { key: 'termsOfUse' as AdminTab, label: 'Terms of Use', group: 'Legal & Static Pages' },
    { key: 'warrantyInfo' as AdminTab, label: 'Warranty Info', group: 'Legal & Static Pages' },
    { key: 'careers' as AdminTab, label: 'Careers Page', group: 'Legal & Static Pages' },
  ]
});


const AdminLayout: React.FC = () => {
  const { isAdmin, currentUser } = useAuth();
  const { isLoading: isAppContextLoading } = useAdmin();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);

  const adminTabsConfig = getAdminTabs();
  const alwaysVisibleAdminTabs = adminTabsConfig.alwaysVisible;
  const dropdownAdminTabs = adminTabsConfig.dropdown;


  if (!isAdmin && currentUser) { 
    return <Navigate to="/" replace />;
  }
  if (!currentUser && !isAppContextLoading) { 
    return <Navigate to="/login?redirect=/admin" replace />;
  }
  if (isAppContextLoading && !currentUser) { 
    return <LoadingSpinner />;
  }


  const toggleAdminMenu = () => setIsAdminMenuOpen(!isAdminMenuOpen);
  const selectAdminTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setIsAdminMenuOpen(false);
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'users': return <AdminUsers />;
      case 'activityLog': return <AdminActivityLog />;
      case 'appSettings': return <AdminAppSettings />;
      case 'repairs': return <AdminRepairs />;
      case 'products': return <AdminProducts />;
      case 'reviews': return <AdminReviews />;
      case 'newsletter': return <AdminNewsletter />;
      case 'emailCampaigns': return <AdminEmails />;
      case 'topBarSettings': return <AdminTopBarSettings />;
      case 'heroSlides': return <AdminHeroSlides />;
      case 'blog': return <AdminBlogPosts />;
      case 'blogComments': return <AdminBlogComments />;
      case 'faqs': return <AdminFAQs />;
      case 'aboutUs': return <AdminPageContentAbout />;
      case 'faqPageContent': return <AdminPageContentFAQ />;
      case 'services': return <AdminPageContentServices />;
      case 'whyChooseUs': return <AdminPageContentWhyChooseUs />;
      case 'contact': return <AdminPageContentContact />;
      case 'privacyPolicy': return <AdminPageContentPrivacy />;
      case 'termsOfUse': return <AdminPageContentTerms />;
      case 'warrantyInfo': return <AdminPageContentWarranty />;
      case 'careers': return <AdminPageContentCareers />;
      default: return <AdminUsers />; 
    }
  };
  
  const groupedDropdownTabs = dropdownAdminTabs.reduce((acc, tab) => {
    (acc[tab.group] = acc[tab.group] || []).push(tab);
    return acc;
  }, {} as Record<string, { key: AdminTab; label: string }[]>);


  return (
    <div className="container mx-auto py-8 px-2 md:px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        {currentUser && (
          <p className="text-sm text-gray-600">
            <>Logged in as <span className="font-semibold">{currentUser.email}</span> (Role: <span className="font-semibold">{currentUser.role}</span>)</>
          </p>
        )}
      </div>

      <div className="mb-8">
        <div className="md:hidden relative">
          <button
            onClick={toggleAdminMenu}
            className="w-full bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-md flex justify-between items-center"
          >
            <span>Manage: {[...alwaysVisibleAdminTabs, ...dropdownAdminTabs].find(t => t.key === activeTab)?.label}</span>
            <svg className={`w-4 h-4 transition-transform ${isAdminMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </button>
          {isAdminMenuOpen && (
            <div className="absolute top-full left-0 right-0 bg-white shadow-lg rounded-md mt-1 z-50 max-h-96 overflow-y-auto">
              {alwaysVisibleAdminTabs.map(tab => (
                <button key={tab.key} onClick={() => selectAdminTab(tab.key)} className={`block w-full text-left px-4 py-2 text-sm ${activeTab === tab.key ? 'bg-blue-500 text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
                  {tab.label}
                </button>
              ))}
              {Object.entries(groupedDropdownTabs).map(([groupName, tabs]) => (
                <div key={groupName}>
                  <p className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50 sticky top-0">{groupName}</p>
                  {tabs.map(tab => (
                    <button key={tab.key} onClick={() => selectAdminTab(tab.key)} className={`block w-full text-left px-4 py-2 text-sm ${activeTab === tab.key ? 'bg-blue-500 text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
                      {tab.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="hidden md:flex flex-wrap items-center gap-1 border-b-2 border-gray-200 pb-2">
          {alwaysVisibleAdminTabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 rounded-t-md text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab.key ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-200 hover:text-blue-600'}`}
            >
              {tab.label}
            </button>
          ))}
          {Object.entries(groupedDropdownTabs).map(([groupName, tabs]) => (
            <div key={groupName} className="relative group">
              <button className="px-3 py-1.5 rounded-t-md text-sm font-medium text-gray-600 hover:bg-gray-200 hover:text-blue-600 transition-colors flex items-center whitespace-nowrap">
                {groupName} <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </button>
              <div className="absolute left-0 mt-0 min-w-max rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto transition-opacity duration-150 ease-in-out z-50">
                <div className="py-1" role="menu" aria-orientation="vertical">
                  {tabs.map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`block w-full text-left px-4 py-2 text-sm whitespace-nowrap ${activeTab === tab.key ? 'bg-blue-500 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                      role="menuitem"
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-xl">
        {isAppContextLoading && !['users', 'activityLog', 'appSettings'].includes(activeTab) && <LoadingSpinner />}
        {renderActiveTabContent()}
      </div>
    </div>
  );
};

export default AdminLayout;
