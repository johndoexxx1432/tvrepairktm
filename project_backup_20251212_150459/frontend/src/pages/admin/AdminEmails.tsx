import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAdmin } from '../../contexts/AdminContext';
import Modal from '../../components/Modal';
import { useToast } from '../../contexts/ToastContext';

const AdminEmails: React.FC = () => {
    const { 
        emailCampaigns, 
        newsletterSubscriptions,
        adminSendNewsletterEmailInContext,
        adminDeleteEmailCampaignInContext
    } = useAdmin();
    const { addToast } = useToast();

    const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);
    const [emailSubject, setEmailSubject] = useState('');
    const [emailBody, setEmailBody] = useState('');
    const [isSending, setIsSending] = useState(false);
    
    const activeSubscriberCount = newsletterSubscriptions.filter(s => s.isActive).length;

    const handleSendEmail = async (e: FormEvent) => {
        e.preventDefault();
        if (!emailSubject.trim() || !emailBody.trim()) {
            addToast("Subject and body cannot be empty.", "warning");
            return;
        }

        if (window.confirm(`Are you sure you want to send this email to ${activeSubscriberCount} subscribers?`)) {
            setIsSending(true);
            const success = await adminSendNewsletterEmailInContext(emailSubject, emailBody);
            setIsSending(false);
            if (success) {
                setIsComposeModalOpen(false);
                setEmailSubject('');
                setEmailBody('');
            }
            // Error toast is handled by context
        }
    };

    const handleDelete = (id: string, subject: string) => {
        if(window.confirm(`Are you sure you want to delete the campaign "${subject}"? This cannot be undone.`)){
            adminDeleteEmailCampaignInContext(id);
        }
    };
    
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Email Campaigns</h2>
                <button 
                    onClick={() => setIsComposeModalOpen(true)} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors"
                >
                    Compose New Email
                </button>
            </div>
            
            <div className="mt-4">
                <h3 className="text-lg font-medium text-gray-700 mb-2">Sent Campaigns History</h3>
                 <div className="overflow-x-auto border rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Sent Date</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Recipients</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 text-sm">
                            {emailCampaigns.map(campaign => (
                                <tr key={campaign.id}>
                                    <td className="px-4 py-2 font-medium">{campaign.subject}</td>
                                    <td className="px-4 py-2 text-gray-600">{new Date(campaign.sentAt || campaign.createdAt).toLocaleString()}</td>
                                    <td className="px-4 py-2 text-gray-600">{campaign.recipientCount}</td>
                                    <td className="px-4 py-2">
                                        <button onClick={() => handleDelete(campaign.id, campaign.subject)} className="bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded-md">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {emailCampaigns.length === 0 && (
                        <p className="text-center text-gray-500 p-4">No campaigns have been sent yet.</p>
                    )}
                </div>
            </div>

            {isComposeModalOpen && (
                <Modal isOpen={isComposeModalOpen} onClose={() => setIsComposeModalOpen(false)} title="Compose Newsletter Email" maxWidthClass="max-w-2xl">
                    <form onSubmit={handleSendEmail} className="space-y-4 max-h-[80vh] overflow-y-auto p-1">
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-800">
                            This email will be sent to <strong>{activeSubscriberCount}</strong> active subscriber(s).
                        </div>
                        <div>
                            <label htmlFor="emailSubject" className="block text-sm font-medium text-gray-700">Subject</label>
                            <input type="text" id="emailSubject" value={emailSubject} onChange={e => setEmailSubject(e.target.value)} required className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                        </div>
                        <div>
                            <label htmlFor="emailBody" className="block text-sm font-medium text-gray-700">Body</label>
                            <textarea id="emailBody" value={emailBody} onChange={e => setEmailBody(e.target.value)} required rows={10} className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="You can use plain text. Basic HTML is also supported."></textarea>
                        </div>
                         <button type="submit" disabled={isSending} className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors">
                            {isSending ? 'Sending...' : `Send to ${activeSubscriberCount} Subscribers`}
                        </button>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default AdminEmails;
