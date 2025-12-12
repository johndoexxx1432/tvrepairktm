import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { JobOpening, JobType } from '../../../types';
import Modal from '../../../components/Modal';
import { useAdmin } from '../../../contexts/AdminContext';
import { JOB_TYPE_OPTIONS } from '../../../constants';

interface AdminJobOpeningFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingJob: JobOpening | null;
    onSubmitSuccess: () => void;
}

const initialJobOpeningForm: Omit<JobOpening, 'id' | 'postedDate'> = {
  title: '',
  location: 'Kathmandu, Nepal',
  type: JobType.FullTime,
  summary: '',
  responsibilities: [],
  qualifications: [],
  isActive: true,
};

const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const scrollableFormContainerStyle = "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";

const AdminJobOpeningFormModal: React.FC<AdminJobOpeningFormModalProps> = ({ isOpen, onClose, editingJob, onSubmitSuccess }) => {
    const { addJobOpeningAsAdmin, updateJobOpeningAsAdmin } = useAdmin();
    const [jobForm, setJobForm] = useState<Omit<JobOpening, 'id' | 'postedDate'>>(initialJobOpeningForm);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (editingJob) {
            setJobForm({
                title: editingJob.title, location: editingJob.location, type: editingJob.type,
                summary: editingJob.summary, responsibilities: editingJob.responsibilities,
                qualifications: editingJob.qualifications, isActive: editingJob.isActive,
            });
        } else {
            setJobForm(initialJobOpeningForm);
        }
    }, [editingJob, isOpen]);

    const handleJobFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (name === 'responsibilities' || name === 'qualifications') {
            setJobForm({ ...jobForm, [name]: value.split('\n').map(s => s.trim()).filter(s => s) });
        } else if (type === 'checkbox') {
            setJobForm({ ...jobForm, [name]: (e.target as HTMLInputElement).checked });
        } else {
            setJobForm({ ...jobForm, [name]: value });
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        let success = false;
        if (editingJob) {
            success = await updateJobOpeningAsAdmin(editingJob.id, jobForm);
        } else {
            success = await addJobOpeningAsAdmin(jobForm);
        }
        setIsSaving(false);
        if (success) {
            onSubmitSuccess();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={editingJob ? "Edit Job Opening" : "Add New Job Opening"} maxWidthClass="max-w-xl">
            <form onSubmit={handleSubmit} className={`${scrollableFormContainerStyle} space-y-3`}>
                <div><label htmlFor="jobTitle" className={labelStyle}>Title</label><input type="text" id="jobTitle" name="title" value={jobForm.title} onChange={handleJobFormChange} required className={inputStyle}/></div>
                <div><label htmlFor="jobLocation" className={labelStyle}>Location</label><input type="text" id="jobLocation" name="location" value={jobForm.location} onChange={handleJobFormChange} required className={inputStyle}/></div>
                <div>
                    <label htmlFor="jobType" className={labelStyle}>Type</label>
                    <select id="jobType" name="type" value={jobForm.type} onChange={handleJobFormChange} className={inputStyle}>
                        {JOB_TYPE_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
                <div><label htmlFor="jobSummary" className={labelStyle}>Summary</label><textarea id="jobSummary" name="summary" value={jobForm.summary} onChange={handleJobFormChange} rows={3} required className={inputStyle}></textarea></div>
                <div><label htmlFor="jobResponsibilities" className={labelStyle}>Responsibilities (one per line)</label><textarea id="jobResponsibilities" name="responsibilities" value={jobForm.responsibilities.join('\n')} onChange={handleJobFormChange} rows={4} className={inputStyle}></textarea></div>
                <div><label htmlFor="jobQualifications" className={labelStyle}>Qualifications (one per line)</label><textarea id="jobQualifications" name="qualifications" value={jobForm.qualifications.join('\n')} onChange={handleJobFormChange} rows={4} className={inputStyle}></textarea></div>
                <div className="flex items-center"><input type="checkbox" id="jobIsActive" name="isActive" checked={jobForm.isActive} onChange={handleJobFormChange} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"/><label htmlFor="jobIsActive" className="ml-2 text-sm text-gray-700">Is Active?</label></div>
                <button type="submit" className={`${buttonStyle} w-full mt-2`} disabled={isSaving}>
                    {isSaving ? 'Saving...' : (editingJob ? 'Save Changes' : 'Add Job Opening')}
                </button>
            </form>
        </Modal>
    );
};

export default AdminJobOpeningFormModal;
