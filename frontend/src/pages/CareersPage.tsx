import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { useContent } from '../contexts/ContentContext';
import { useData } from '../contexts/DataContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { JobOpening } from '../types';
import JobApplicationModal from '../components/JobApplicationModal';

const CareersPage: React.FC = () => {
  const { careersPageInfo, isLoading: isContentLoading } = useContent();
  const { jobOpenings, isLoading: isDataLoading } = useData();
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [selectedJobTitle, setSelectedJobTitle] = useState('');

  const toggleJobDetails = (jobId: string) => {
    setExpandedJobId(expandedJobId === jobId ? null : jobId);
  };
  
  const createMarkup = (htmlContent: string | undefined) => {
    if (!htmlContent) return { __html: '' };
    // Basic script tag removal for security. For more robust sanitization, a library like DOMPurify would be recommended.
    const sanitizedContent = htmlContent.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    return { __html: sanitizedContent };
  };

  const handleApplyClick = (jobTitle: string) => {
    setSelectedJobTitle(jobTitle);
    setIsApplicationModalOpen(true);
  };


  if (isContentLoading || isDataLoading) {
    return <LoadingSpinner />;
  }

  if (!careersPageInfo) {
    return (
      <div className="container mx-auto py-12 px-4">
        <h1 className="text-3xl font-bold text-center">Careers</h1>
        <p className="text-center mt-4">Career information is currently unavailable. Please check back later.</p>
      </div>
    );
  }
  
  const activeJobOpenings = jobOpenings.filter(job => job.isActive).sort((a,b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime());

  return (
    <>
      <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <header className="text-center mb-16">
            <h1 className="text-5xl font-bold text-blue-700 tracking-tight">
              {careersPageInfo.pageTitle}
            </h1>
            {careersPageInfo.introductionText && (
              // If introductionText might have newlines that need to be respected as simple line breaks,
              // and it's not HTML, consider adding style={{ whiteSpace: 'pre-line' }} to the <p> tag.
              // However, given the current createMarkup, it will render as is.
              <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto" dangerouslySetInnerHTML={createMarkup(careersPageInfo.introductionText)} />
            )}
          </header>

          {careersPageInfo.whyWorkWithUsSectionTitle && careersPageInfo.whyWorkWithUsContent && (
            <section className="mb-12 p-6 md:p-8 bg-white rounded-xl shadow-lg">
              <h2 className="text-3xl font-semibold text-gray-800 mb-6 text-center">{careersPageInfo.whyWorkWithUsSectionTitle}</h2>
              <div className="prose prose-lg max-w-none mx-auto text-gray-700" dangerouslySetInnerHTML={createMarkup(careersPageInfo.whyWorkWithUsContent)} />
            </section>
          )}
          
          <section className="max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-semibold text-gray-800 mb-8 text-center">Current Openings</h2>
            {isDataLoading && activeJobOpenings.length === 0 && <LoadingSpinner />}
            {!isDataLoading && activeJobOpenings.length === 0 ? (
              <p className="text-center text-gray-600">
                We do not have any open positions at the moment. Please check back later or send us your CV for future consideration.
              </p>
            ) : (
              <div className="space-y-8">
                {activeJobOpenings.map((job: JobOpening) => (
                  <div key={job.id} className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3">
                      <h3 className="text-2xl font-semibold text-blue-600">{job.title}</h3>
                      <span className="text-sm text-gray-500 mt-2 sm:mt-0">Posted: {new Date(job.postedDate).toLocaleDateString()}</span>
                    </div>
                    <div className="text-sm text-gray-600 mb-3">
                      <span className="font-medium">Location:</span> {job.location} | <span className="font-medium">Type:</span> {job.type}
                    </div>
                    <p className="text-gray-700 leading-relaxed mb-4">{job.summary}</p>
                    
                    {expandedJobId === job.id && (
                      <div className="mt-4 pt-4 border-t border-gray-200 text-sm text-gray-700 space-y-3">
                        <div>
                          <h4 className="font-semibold mb-1">Responsibilities:</h4>
                          <ul className="list-disc list-inside pl-4 space-y-0.5">
                            {job.responsibilities.map((resp, i) => <li key={i}>{resp}</li>)}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-1">Qualifications:</h4>
                          <ul className="list-disc list-inside pl-4 space-y-0.5">
                            {job.qualifications.map((qual, i) => <li key={i}>{qual}</li>)}
                          </ul>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 mt-4">
                      <button 
                          onClick={() => toggleJobDetails(job.id)}
                          className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-4 rounded-md transition duration-150 text-sm"
                      >
                          {expandedJobId === job.id ? 'Hide Details' : 'View Details'}
                      </button>
                      <button 
                        onClick={() => handleApplyClick(job.title)}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-md transition duration-150 text-sm"
                        aria-label={'Apply for ' + job.title}
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          <p className="mt-6 text-center text-xs text-gray-500">Careers Page Last Updated: {new Date(careersPageInfo.lastUpdated).toLocaleString()}</p>
        </div>
      </div>
      <JobApplicationModal 
        isOpen={isApplicationModalOpen}
        onClose={() => setIsApplicationModalOpen(false)}
        jobTitle={selectedJobTitle}
      />
    </>
  );
};

export default CareersPage;
