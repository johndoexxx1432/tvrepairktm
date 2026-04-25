import React, { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";



import { PaymentStatus, RepairRequest, RepairStatus, TVType } from "../../../types";
import Modal from "../../../components/Modal";
import { useAdmin } from "@/contexts/AdminContext";
import { PAYMENT_STATUS_OPTIONS, REPAIR_STATUS_OPTIONS, TV_TYPES_OPTIONS } from "../../../constants";

interface AdminRepairFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingRequest: RepairRequest | null;
    onSubmitSuccess: () => void;
}

const initialFormData: Omit<RepairRequest, "id" | "submissionDate" | "lastUpdateDate"> = {
    userId: null,
    ticketNo: "",
    userName: "",
    tvType: TVType.LED,
    brand: "",
    model: "",
    issueDescription: "",
    preferredPickupTime: new Date().toISOString().slice(0, 16),
    status: RepairStatus.SUBMITTED,
    pickupAddress: "",
    contactNumber: "",
    adminNotes: "",
    internalNotes: "",
    estimatedCost: undefined,
    actualCost: undefined,
    paidAmount: undefined,
    balanceAmount: undefined,
    paymentStatus: PaymentStatus.UNPAID,
    deliveryOption: "pickup",
    isPublic: false,
    customerFeedback: "",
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
              preferredPickupTime: editingRequest.preferredPickupTime ? new Date(editingRequest.preferredPickupTime).toISOString().slice(0, 16) : initialFormData.preferredPickupTime,
            });
        } else {
            setFormData(initialFormData);
        }
    }, [editingRequest, isOpen]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === "number" ? parseFloat(value) || undefined : value }));
    };
      
    const handleUserSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const selectedUserId = e.target.value;
        const selectedUser = allUsers.find(u => u.id === selectedUserId);
        setFormData(prev => ({
            ...prev,
            userId: selectedUserId || null,
            userName: selectedUser?.name || selectedUser?.username || "",
            contactNumber: selectedUser?.contactNumber || ""
        }));
    };

    const computedBalance = useMemo(() => {
        if (typeof formData.actualCost !== "number") return undefined;
        return Math.max(formData.actualCost - (formData.paidAmount || 0), 0);
    }, [formData.actualCost, formData.paidAmount]);

    const computedPaymentStatus = useMemo(() => {
        if (!formData.paidAmount || formData.paidAmount <= 0) return PaymentStatus.UNPAID;
        if (typeof formData.actualCost === "number" && formData.paidAmount >= formData.actualCost) return PaymentStatus.PAID;
        return PaymentStatus.PARTIAL;
    }, [formData.actualCost, formData.paidAmount]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const dataToSubmit: any = {
            ...formData,
            preferredPickupTime: formData.preferredPickupTime ? new Date(formData.preferredPickupTime).toISOString() : undefined,
            balanceAmount: computedBalance,
            paymentStatus: formData.paymentStatus || computedPaymentStatus,
            userId: formData.userId || null,
        };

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
        <Modal isOpen={isOpen} onClose={onClose} title={editingRequest ? "Edit Work Record" : "Add Work Record"} maxWidthClass="max-w-2xl">
            <form onSubmit={handleSubmit} className="space-y-3 max-h-[80vh] overflow-y-auto p-1">
                <select value={formData.userId || ""} onChange={handleUserSelectChange} className="w-full p-2 border rounded-md">
                    <option value="">-- Select an Existing User (optional) --</option>
                    {allUsers.map(user => <option key={user.id} value={user.id}>{user.name || user.username} ({user.email})</option>)}
                </select>
                <input type="text" name="ticketNo" placeholder="Ticket / SN (optional)" value={formData.ticketNo || ""} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <input type="text" name="userName" placeholder="Customer Name" value={formData.userName} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <input type="text" name="contactNumber" placeholder="Contact Number" value={formData.contactNumber} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <input type="text" name="pickupAddress" placeholder="Customer Address" value={formData.pickupAddress} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <select name="tvType" value={formData.tvType} onChange={handleChange} className="w-full p-2 border rounded-md">{TV_TYPES_OPTIONS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}</select>
                <input type="text" name="brand" placeholder="Brand" value={formData.brand} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <input type="text" name="model" placeholder="TV Model (optional)" value={formData.model || ""} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <textarea name="issueDescription" placeholder="Issue / Matter" value={formData.issueDescription} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                <input type="datetime-local" name="preferredPickupTime" value={formData.preferredPickupTime} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border rounded-md">{REPAIR_STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
                <textarea name="adminNotes" placeholder="Admin Notes" value={formData.adminNotes || ""} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <textarea name="internalNotes" placeholder="Internal Notes" value={formData.internalNotes || ""} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <input type="number" name="estimatedCost" placeholder="Estimated Cost" value={formData.estimatedCost || ""} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <input type="number" name="actualCost" placeholder="Actual Cost" value={formData.actualCost || ""} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <input type="number" name="paidAmount" placeholder="Paid Amount" value={formData.paidAmount || ""} onChange={handleChange} className="w-full p-2 border rounded-md" />
                <input type="number" name="balanceAmount" placeholder="Balance Amount" value={computedBalance ?? formData.balanceAmount ?? ""} readOnly className="w-full p-2 border rounded-md bg-gray-50" />
                <select name="paymentStatus" value={formData.paymentStatus || computedPaymentStatus} onChange={handleChange} className="w-full p-2 border rounded-md">
                    {PAYMENT_STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <button type="submit" disabled={isLoading} className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700">
                    {isLoading ? "Saving..." : (editingRequest ? "Save Changes" : "Create Work Record")}
                </button>
            </form>
        </Modal>
    );
};

export default AdminRepairFormModal;
