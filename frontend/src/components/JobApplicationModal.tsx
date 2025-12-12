import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import Modal from './Modal';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { uploadToCloudinary } from '../utils/cloudinaryUploader';
import { GUEST_USER_ID } from '../constants';

interface JobApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobTitle: string;
}

const JobApplicationModal: React.FC<JobApplicationModalProps> = ({ isOpen, onClose, jobTitle }) => {
    const { currentUser } = useAuth();
    const { addToast } = useToast();
    
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        coverLetter: '',
    });
    const [cvFile, setCvFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (currentUser) {
            setFormData({
                name: currentUser.name || '',
                email: currentUser.email || '',
                phone: currentUser.contactNumber || '',
                coverLetter: '',
            });
        }
    }, [currentUser, isOpen]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setCvFile(file);
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!cvFile) {
            addToast('Please upload your CV.', 'warning');
            return;
        }
        setIsSubmitting(true);
        try {
            const cvUrl = await uploadToCloudinary(cvFile, 'raw');
            
            const commentBody = `
                Applicant Name: ${formData.name}
                Email: ${formData.email}
                Phone: ${formData.phone}
                CV Link: ${cvUrl}
                --- Cover Letter ---
                ${formData.coverLetter}
            `;

            const success = await submitReview({
                targetId: 'job-application',
                targetType: 'general',
                userId: currentUser?.id || GUEST_USER_ID,
                authorName: formData.name,
                authorEmail: formData.email,
                rating: 5, // Default, not shown
                subject: `Application for ${jobTitle}`,
                comment: commentBody,
            });

            if (success) {
                addToast('Your application has been submitted successfully!', 'success');
                onClose();
            }
        } catch (error: any) {
            addToast(`Submission failed: ${error.message}`, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Apply for ${jobTitle}`} maxWidthClass="max-w-2xl">
            <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto p-1">
                <div><label className="text-sm font-medium">Full Name</label><input type="text" name="name" value={formData.name} onChange={handleChange} required className={inputStyle} /></div>
                <div><label className="text-sm font-medium">Email</label><input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputStyle} /></div>
                <div><label className="text-sm font-medium">Phone (Optional)</label><input type="tel" name="phone" value={formData.phone} onChange={handleChange} className={inputStyle} /></div>
                <div><label className="text-sm font-medium">Cover Letter</label><textarea name="coverLetter" value={formData.coverLetter} onChange={handleChange} rows={5} required className={inputStyle}></textarea></div>
                <div><label className="text-sm font-medium">Upload CV (PDF, DOC, DOCX)</label><input type="file" name="cv" onChange={handleFileChange} required accept=".pdf,.doc,.docx" className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" /></div>
                <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-md shadow-sm transition duration-150 ease-in-out disabled:opacity-50 text-base">
                    {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </button>
            </form>
        </Modal>
    );
};

export default JobApplicationModal;