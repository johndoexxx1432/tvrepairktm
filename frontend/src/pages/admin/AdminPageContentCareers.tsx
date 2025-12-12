import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { useAdmin } from '../../contexts/AdminContext';
import { CareersPageInfo, JobOpening } from '../../types';
import { useToast } from '../../contexts/ToastContext';
import AdminJobOpeningFormModal from './components/AdminJobOpeningFormModal';
import LoadingSpinner from '../../components/LoadingSpinner';
import JobApplicationModal from '../../components/JobApplicationModal';

// Common Styles
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";

const AdminPageContentCareers: React.FC = () => {
  const { 
    careersPageInfo, updateCareersPageInfoAsAdmin, 
    jobOpenings, deleteJobOpeningAsAdmin,
    isLoading: isAppContextLoading 
  } = useAdmin();
  const { addToast } = useToast();

  const [pageInfoForm, setPageInfoForm] = useState<Partial<CareersPageInfo>>({});
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [currentJob, setCurrentJob] = useState<JobOpening | null>(null);
  const [isSavingPageInfo, setIsSavingPageInfo] = useState(false);

  useEffect(() => {
    if (careersPageInfo) {
      setPageInfoForm({
        introductionText: careersPageInfo.introductionText,
        whyWorkWithUsSectionTitle: careersPageInfo.whyWorkWithUsSectionTitle,
        whyWorkWithUsContent: careersPageInfo.whyWorkWithUsContent,
      });
    }
  }, [careersPageInfo]);

  const handlePageInfoChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setPageInfoForm({ ...pageInfoForm, [e.target.name]: e.target.value });
  };

  const handlePageInfoSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!careersPageInfo) {
        addToast("Careers page info not loaded.", "error");
        return;
    }
    setIsSavingPageInfo(true);
    const updatedInfo: CareersPageInfo = {
      ...careersPageInfo, // pageTitle and lastUpdated from original
      introductionText: pageInfoForm.introductionText || careersPageInfo.introductionText,
      whyWorkWithUsSectionTitle: pageInfoForm.whyWorkWithUsSectionTitle || careersPageInfo.whyWorkWithUsSectionTitle,
      whyWorkWithUsContent: pageInfoForm.whyWorkWithUsContent || careersPageInfo.whyWorkWithUsContent,
      lastUpdated: new Date().toISOString() // Update lastUpdated on save
    };
    await updateCareersPageInfoAsAdmin(updatedInfo);
    setIsSavingPageInfo(false);
  };

  const openJobModal = (job?: JobOpening) => {
    setCurrentJob(job || null);
    setJobModalOpen(true);
  };
  
  const closeJobModal = () => {
    setCurrentJob(null);
    setJobModalOpen(false);
  }

  const handleDeleteJob = async (jobId: string) => {
    if (window.confirm('Are you sure you want to delete this job opening?')) {
      await deleteJobOpeningAsAdmin(jobId);
    }
  };

  if (isAppContextLoading && (!careersPageInfo || !jobOpenings)) {
    return <LoadingSpinner />;
  }

  if (!careersPageInfo) {
    return <p>Careers Page content not available or failed to load.</p>;
  }

  const sortedJobOpenings = [...jobOpenings].sort((a,b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime());

  const getJobTypeLabel = (type: JobOpening['type']) => {
    // Add spaces before capital letters for readability, e.g., FullTime -> Full Time
    return type.replace(/([A-Z])/g, ' $1').trim();
  };

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Manage Careers Page Information</h2>
        <form onSubmit={handlePageInfoSubmit} className="space-y-4 p-4 border rounded-md bg-gray-50">
          <div>
            <label htmlFor="introductionText" className={labelStyle}>Introduction Text (Markdown/HTML supported)</label>
            <textarea id="introductionText" name="introductionText" value={pageInfoForm.introductionText || ''} onChange={handlePageInfoChange} rows={4} className={inputStyle} />
          </div>
          <div>
            <label htmlFor="whyWorkWithUsSectionTitle" className={labelStyle}>"Why Work With Us" Section Title</label>
            <input type="text" id="whyWorkWithUsSectionTitle" name="whyWorkWithUsSectionTitle" value={pageInfoForm.whyWorkWithUsSectionTitle || ''} onChange={handlePageInfoChange} className={inputStyle} />
          </div>
          <div>
            <label htmlFor="whyWorkWithUsContent" className={labelStyle}>"Why Work With Us" Content (Markdown/HTML supported; use newlines for list items)</label>
            <textarea id="whyWorkWithUsContent" name="whyWorkWithUsContent" value={pageInfoForm.whyWorkWithUsContent || ''} onChange={handlePageInfoChange} rows={6} className={inputStyle} />
          </div>
          <p className="text-xs text-gray-500">Page Info Last Updated: {new Date(careersPageInfo.lastUpdated).toLocaleString()}</p>
          <button type="submit" disabled={isSavingPageInfo} className={buttonStyle}>
            {isSavingPageInfo ? 'Saving...' : 'Save Page Information'}
          </button>
        </form>
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-gray-800">Manage Job Openings</h2>
          <button onClick={() => openJobModal()} className={buttonStyle}>Add New Job Opening</button>
        </div>
        <div className="space-y-3">
          {sortedJobOpenings.map(job => (
            <div key={job.id} className="p-3 border rounded-md bg-white shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-700">{job.title} <span className={`text-xs ml-2 px-1.5 py-0.5 rounded-full ${job.isActive ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>{job.isActive ? 'Active' : 'Inactive'}</span></h3>
                  <p className="text-sm text-gray-600">{job.location} - {getJobTypeLabel(job.type)}</p>
                  <p className="text-xs text-gray-500">Posted: {new Date(job.postedDate).toLocaleDateString()}</p>
                </div>
                <div className="space-x-2 flex-shrink-0">
                  <button onClick={() => openJobModal(job)} className={editButtonStyle}>Edit</button>
                  <button onClick={() => handleDeleteJob(job.id)} className={deleteButtonStyle}>Delete</button>
                </div>
              </div>
            </div>
          ))}
           {sortedJobOpenings.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No job openings found.</p>}
        </div>
      </section>

      <AdminJobOpeningFormModal
        isOpen={jobModalOpen}
        onClose={closeJobModal}
        editingJob={currentJob}
        onSubmitSuccess={closeJobModal}
      />
    </div>
  );
};

export default AdminPageContentCareers;
