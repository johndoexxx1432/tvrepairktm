import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { RepairRequest, RepairStatus } from '../types';

interface RepairStatusCardProps {
  request: RepairRequest;
}

const getStatusColor = (status: RepairStatus): string => {
  switch (status) {
    case RepairStatus.REQUESTED: return 'bg-blue-100 text-blue-800';
    case RepairStatus.PICKED_UP: return 'bg-indigo-100 text-indigo-800';
    case RepairStatus.DIAGNOSING:
    case RepairStatus.DIAGNOSED: return 'bg-yellow-100 text-yellow-800';
    case RepairStatus.QUOTE_APPROVED:
    case RepairStatus.REPAIRING: return 'bg-purple-100 text-purple-800';
    case RepairStatus.REPAIRED: return 'bg-green-100 text-green-800';
    case RepairStatus.DELIVERED: return 'bg-teal-100 text-teal-800';
    case RepairStatus.CANCELLED:
    case RepairStatus.QUOTE_REJECTED: return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const RepairStatusCard: React.FC<RepairStatusCardProps> = ({ request }) => {
  const { isAdmin } = useAuth();
  const issueSummary = request.issueDescription
    ? `${request.issueDescription.substring(0, 100)}${request.issueDescription.length > 100 ? "..." : ""}`
    : "Details not available.";
  const showSensitiveDetails = isAdmin && (request.contactNumber || request.pickupAddress);

  return (
    <div className="bg-white shadow-lg rounded-lg p-6 mb-6 border border-gray-200 hover:shadow-xl transition-shadow duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <h3 className="text-xl font-semibold text-gray-800">
          Repair ID: <span className="text-blue-600">{request.id.slice(-6)}</span>
        </h3>
        <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(request.status)}`}>
          {request.status.replace(/_/g, ' ')}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
        <p><strong>TV:</strong> {request.brand} {request.model || request.tvType}</p>
        <p><strong>Submitted:</strong> {new Date(request.submissionDate).toLocaleDateString()}</p>
        <p><strong>Issue:</strong> {issueSummary}</p>
        <p><strong>Last Update:</strong> {new Date(request.lastUpdateDate).toLocaleString()}</p>
        {request.estimatedCost && <p><strong>Estimated Cost:</strong> Rs. {request.estimatedCost}</p>}
        {request.actualCost && <p><strong>Actual Cost:</strong> Rs. {request.actualCost}</p>}
      </div>
      {request.adminNotes && (
        <div className="mt-4 p-3 bg-gray-50 rounded-md border border-gray-200">
          <h4 className="font-semibold text-gray-600">Admin Notes:</h4>
          <p className="text-sm text-gray-600 whitespace-pre-wrap">{request.adminNotes}</p>
        </div>
      )}
       <div className="mt-4 text-xs text-gray-500">
        <p>Requested by: {request.userName}</p>
        {request.preferredPickupTime && (
          <p>Preferred pickup time: {new Date(request.preferredPickupTime).toLocaleString()}</p>
        )}
        {showSensitiveDetails && (
          <p>
            Contact: {request.contactNumber ?? "N/A"}
            {request.pickupAddress ? ` · Pickup at ${request.pickupAddress}` : ""}
          </p>
        )}
        {request.deliveryOption === 'delivery-requested' && (
            <p>Delivery Requested. Charge: Rs. {request.deliveryCharge !== undefined ? request.deliveryCharge : 'To be quoted'}</p>
        )}
      </div>
    </div>
  );
};

export default RepairStatusCard;
