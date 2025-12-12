import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { RepairRequest, RepairStatus, TVType } from '../../../types';
import Modal from '../../../components/Modal';
import { useAdmin } from '../../../contexts/AdminContext';
import { REPAIR_STATUS_OPTIONS, TV_TYPES_OPTIONS } from '../../../constants';

interface AdminRepairFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingRequest: RepairRequest | null;
    onSubmitSuccess: () => void;
}

const initialFormData: Omit<RepairRequest, 'id' | 'submissionDate' | 'lastUpdateDate'> = {
    userId: '',
    userName: '',
    tvType: TVType.LED,
    brand: '',
    model: '',
    issueDescription: '',
    preferredPickupTime: new Date().toISOString().slice(0, 16),
    status: RepairStatus.REQUESTED,
    pickupAddress: '',
    contactNumber: '',
    adminNotes: '',
    estimatedCost: undefined,
    actualCost: undefined,
    deliveryOption: 'pickup',
    isPublic: false,
    customerFeedback: '',
};

const AdminRepairFormModal: React.FC<AdminRepairFormModalProps> = ({ isOpen, onClose, editingRequest, onSubmitSuccess }) => {
    const { 
        allUsers,
        adminAddRepairRequestInContext,
        adminUpdateRepairRequestInContext
    } = useAdmin();
    
    const [formData, setFormData] = useState(initialFormData);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (editingRequest) {
            setFormData({
              ...initialFormData,
              ...editingRequest,
              preferredPickupTime: new Date(editingRequest.preferredPickupTime).toISOString().slice(0, 16),
            });
        } else {
            setFormData(initialFormData);
        }
    }, [editingRequest, isOpen]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || undefined : value }));
    };
      
    const handleUserSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const selectedUserId = e.target.value;
        const selectedUser = allUsers.find(u => u.id === selectedUserId);
        setFormData(prev => ({
            ...prev,
            userId: selectedUserId,
            userName: selectedUser?.name || selectedUser?.username || '',
            contactNumber: selectedUser?.contactNumber || ''
        }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const dataToSubmit: any = { ...formData, preferredPickupTime: new Date(formData.preferredPickupTime).toISOString() };

        let success = false;
        if (editingRequest) {
            success = await adminUpdateRepairRequestInContext(editingRequest.id, dataToSubmit);
        } else {
            success = await adminAddRepairRequestInContext(dataToSubmit);
        }
        setIsLoading(false);
        if (success) {
            onSubmitSuccess();
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={editingRequest ? 'Edit Repair Request' : 'Add Repair Request'} maxWidthClass="max-w-2xl">
            <form onSubmit={handleSubmit} className="space-y-3 max-h-[80vh] overflow-y-auto p-1">
                <select value={formData.userId} onChange={handleUserSelectChange} className="w-full p-2 border rounded-md">
                    <option value="">-- Select an Existing User (optional) --</option>
                    {allUsers.map(user => <option key={user.id} value={user.id}>{user.name || user.username} ({user.email})</option>)}
                </select>
                <input type="text" name="userName" placeholder="Customer Name" value={formData.userName} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <input type="text" name="contactNumber" placeholder="Contact Number" value={formData.contactNumber} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <select name="tvType" value={formData.tvType} onChange={handleChange} className="w-full p-2 border rounded-md">{TV_TYPES_OPTIONS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}</select>
                <input type="text" name="brand" placeholder="TV Brand" value={formData.brand} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <input type="text" name="model" placeholder="TV Model (optional)" value={formData.model || ''} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <textarea name="issueDescription" placeholder="Issue Description" value={formData.issueDescription} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <textarea name="pickupAddress" placeholder="Pickup Address" value={formData.pickupAddress} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <input type="datetime-local" name="preferredPickupTime" value={formData.preferredPickupTime} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border rounded-md">{REPAIR_STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
                <textarea name="adminNotes" placeholder="Admin Notes" value={formData.adminNotes || ''} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <input type="number" name="estimatedCost" placeholder="Estimated Cost" value={formData.estimatedCost || ''} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <input type="number" name="actualCost" placeholder="Actual Cost" value={formData.actualCost || ''} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <button type="submit" disabled={isLoading} className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700">
                    {isLoading ? 'Saving...' : (editingRequest ? 'Save Changes' : 'Create Request')}
                </button>
            </form>
        </Modal>
    );
};

export default AdminRepairFormModal;
