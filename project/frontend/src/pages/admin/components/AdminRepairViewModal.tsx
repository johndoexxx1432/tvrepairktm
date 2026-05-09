import React from "react";

import { Link } from 'react-router-dom';
import { RepairRequest } from '../../../types';
import Modal from '../../../components/Modal';
import { formatPreferredPickupTime, getPickupNavigationUrl } from '../../../utils/repairDisplay';

interface AdminRepairViewModalProps {
    viewingRequest: RepairRequest | null;
    onClose: () => void;
}

const DetailRow: React.FC<{ label: string; value?: string | number | null }> = ({ label, value }) => (
    <div>
        <dt className="text-xs font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900">{value || "N/A"}</dd>
    </div>
);

const AdminRepairViewModal: React.FC<AdminRepairViewModalProps> = ({ viewingRequest, onClose }) => {
    if (!viewingRequest) return null;

    const pickupNavigationUrl = getPickupNavigationUrl(viewingRequest);

    return (
        <Modal isOpen={!!viewingRequest} onClose={onClose} title={`Work Record: ${viewingRequest.ticketNo || viewingRequest.id}`} maxWidthClass="max-w-3xl">
            <div className="space-y-4 max-h-[80vh] overflow-y-auto p-1">
                <section>
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">Request Details</h3>
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                        <DetailRow label="Status" value={viewingRequest.status} />
                        <DetailRow label="Ticket No" value={viewingRequest.ticketNo} />
                        <DetailRow label="Submitted" value={new Date(viewingRequest.submissionDate).toLocaleString()} />
                        <DetailRow label="Last Updated" value={new Date(viewingRequest.lastUpdateDate).toLocaleString()} />
                        <DetailRow label="Visibility" value={viewingRequest.isPublic ? 'Public' : "Private"} />
                    </dl>
                </section>
                <section>
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">Customer Information</h3>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                        <DetailRow label="Name" value={viewingRequest.userName} />
                        <DetailRow label="Contact" value={viewingRequest.contactNumber} />
                        <DetailRow label="Pickup Address" value={viewingRequest.pickupAddress} />
                        <DetailRow label="Preferred Pickup" value={formatPreferredPickupTime(viewingRequest.preferredPickupTime)} />
                        {pickupNavigationUrl && (
                            <div>
                                <dt className="text-xs font-medium text-gray-500">Pickup Navigation</dt>
                                <dd className="mt-2">
                                    <a
                                        href={pickupNavigationUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
                                    >
                                        Navigate to Pickup Location
                                    </a>
                                </dd>
                            </div>
                        )}                        
                    </dl>
                </section>
                <section>
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">Device & Issue</h3>
                     <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                        <DetailRow label="TV Type" value={viewingRequest.tvType} />
                        <DetailRow label="Brand" value={viewingRequest.brand} />
                        <DetailRow label="Model" value={viewingRequest.model} />
                    </dl>
                    <div className="mt-2">
                        <dt className="text-xs font-medium text-gray-500">Issue Description</dt>
                        <dd className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded">{viewingRequest.issueDescription}</dd>
                    </div>
                </section>
                 {viewingRequest.issueImageUrls && viewingRequest.issueImageUrls.length > 0 && (
                    <section>
                        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">Issue Images</h3>
                        <div className="flex flex-wrap gap-2">
                            {viewingRequest.issueImageUrls.map((url, idx) => (
                                <a key={idx} href={url} target="_blank" rel="noopener noreferrer">
                                    <img src={url} alt={`Issue ${idx + 1}`} className="h-24 w-24 object-cover rounded shadow"/>
                                </a>
                            ))}
                        </div>
                    </section>
                 )}
                <section>
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">Financials & Logistics</h3>
                     <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                        <DetailRow label="Estimated Cost" value={viewingRequest.estimatedCost ? `Rs. ${viewingRequest.estimatedCost}`: "Not set"} />
                        <DetailRow label="Actual Cost" value={viewingRequest.actualCost ? `Rs. ${viewingRequest.actualCost}`: "Not set"} />
                        <DetailRow label="Paid Amount" value={typeof viewingRequest.paidAmount === "number" ? `Rs. ${viewingRequest.paidAmount}` : "Not set"} />
                        <DetailRow label="Balance" value={typeof viewingRequest.balanceAmount === "number" ? `Rs. ${viewingRequest.balanceAmount}` : "Not set"} />
                        <DetailRow label="Payment Status" value={viewingRequest.paymentStatus} />
                        <DetailRow label="Delivery Option" value={viewingRequest.deliveryOption} />
                    </dl>
                </section>
                {viewingRequest.adminNotes && (
                    <section>
                        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">Admin Notes</h3>
                        <p className="text-sm bg-gray-50 p-2 rounded whitespace-pre-wrap">{viewingRequest.adminNotes}</p>
                    </section>
                )}
                {viewingRequest.internalNotes && (
                    <section>
                        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">Internal Notes</h3>
                        <p className="text-sm bg-gray-50 p-2 rounded whitespace-pre-wrap">{viewingRequest.internalNotes}</p>
                    </section>
                 )}
            </div>
            <div className="mt-6 flex justify-end space-x-2 border-t pt-4">
                <Link to={`/track/${viewingRequest.id}`} target="_blank" rel="noopener noreferrer" className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm transition-colors">
                    Go to Tracking Page
                </Link>
                <button onClick={onClose} className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-md shadow-sm transition-colors">
                    Close
                </button>
            </div>
        </Modal>
    );
};

export default AdminRepairViewModal;
