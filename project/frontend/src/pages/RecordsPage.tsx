import React, { useEffect, useState, useCallback, useContext, createContext, useMemo } from "react";


import { Link, useNavigate } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { useAdmin } from "@/contexts/AdminContext";
import { useAuth } from "@/contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { RepairRequest, RepairStatus } from "../types";
import { REPAIR_STATUS_OPTIONS } from "../constants";
import { useToast } from "@/contexts/ToastContext";

const getStatusColor = (status: RepairStatus): string => {
  switch (status) {
    case RepairStatus.REQUESTED: return "bg-blue-100 text-blue-800";
    case RepairStatus.PICKED_UP: return "bg-indigo-100 text-indigo-800";
    case RepairStatus.DIAGNOSING:
    case RepairStatus.DIAGNOSED: return "bg-yellow-100 text-yellow-800";
    case RepairStatus.QUOTE_APPROVED:
    case RepairStatus.REPAIRING: return "bg-purple-100 text-purple-800";
    case RepairStatus.REPAIRED: return "bg-green-100 text-green-800";
    case RepairStatus.DELIVERED: return "bg-teal-100 text-teal-800";
    case RepairStatus.CANCELLED:
    case RepairStatus.QUOTE_REJECTED: return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

type SortKey = "submissionDate" | "lastUpdateDate" | "status" | "userName";
type SortDirection = "asc" | "desc";

const RecordsPage: React.FC = () => {
  const { repairRequests, isLoading, refetchData } = useData();
  const { toggleRepairVisibility } = useAdmin();
  const { currentUser, isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: "submissionDate", direction: "desc" });

  const recordsToShow = useMemo(() => {
    if (!currentUser) { // Guest user
      return repairRequests.filter(req => req.isPublic);
    }
    if (isAdmin) { // Admin sees all
      return repairRequests;
    }
    // Logged-in user sees their own + all public
    const myRecordIds = new Set(repairRequests.filter(r => r.userId === currentUser.id).map(r => r.id));
    return repairRequests.filter(req => req.isPublic || myRecordIds.has(req.id));
  }, [repairRequests, currentUser, isAdmin]);

  const filteredAndSortedRecords = useMemo(() => {
    let records = [...recordsToShow];

    if (searchQuery) {
      const lowerCaseQuery = searchQuery.toLowerCase();
      records = records.filter(req =>
        req.id.toLowerCase().includes(lowerCaseQuery) ||
        req.userName.toLowerCase().includes(lowerCaseQuery) ||
        req.brand.toLowerCase().includes(lowerCaseQuery) ||
        (req.model || "").toLowerCase().includes(lowerCaseQuery)
      );
    }

    if (statusFilter) {
      records = records.filter(req => req.status === statusFilter);
    }

    records.sort((a, b) => {
      let aValue: any = a[sortConfig.key];
      let bValue: any = b[sortConfig.key];
      if (sortConfig.key === "submissionDate" || sortConfig.key === "lastUpdateDate") {
          aValue = new Date(aValue).getTime();
          bValue = new Date(bValue).getTime();
      }

      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return records;
  }, [recordsToShow, searchQuery, statusFilter, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };
  
  const handleVisibilityToggle = async (recordId: string, currentIsPublic: boolean) => {
      const success = await toggleRepairVisibility(recordId, !currentIsPublic);
      if(success) {
        await refetchData();
      } else {
        addToast("Failed to update visibility.", "error");
      }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto py-8 px-4">
      <button onClick={() => navigate(-1)} className="mb-4 flex items-center text-sm text-gray-600 hover:text-gray-800 group">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        {currentUser ? "Repair Records" : "Public Repair Records"}
      </h1>

      {!currentUser && (
        <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 mb-6 rounded-r-lg" role="alert">
          <p className="font-bold">Sign in for full access!</p>
          <p>You are currently viewing public records. <Link to="/login?redirect=/records" className="font-semibold underline">Log in or create an account</Link> to view your private records and manage their visibility.</p>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Search by ID, name, brand..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md"
        >
          <option value="">All Statuses</option>
          {REPAIR_STATUS_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Records Table */}
      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {/* Sortable headers */}
              <th onClick={() => requestSort("userName")} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Device</th>
              <th onClick={() => requestSort("status")} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer">Status</th>
              <th onClick={() => requestSort("submissionDate")} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer">Submitted</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAndSortedRecords.map(req => (
              <tr key={req.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{req.userName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{req.brand} {req.model}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(req.status)}`}>
                    {req.status.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(req.submissionDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <Link to={`/track/${req.id}`} className="text-indigo-600 hover:text-indigo-900">Details</Link>
                  {(isAdmin || (currentUser && currentUser.id === req.userId)) && (
                    <button
                      onClick={() => handleVisibilityToggle(req.id, !!req.isPublic)}
                      className={`text-xs p-1 rounded ${req.isPublic ? "bg-gray-200 text-gray-700" : "bg-green-200 text-green-800"}`}
                      title={req.isPublic ? "Make Private" : "Make Public"}
                    >
                      {req.isPublic ? "Public" : "Private"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredAndSortedRecords.length === 0 && (
            <p className="text-center text-gray-500 p-8">No records match your criteria.</p>
        )}
      </div>
    </div>
  );
};

export default RecordsPage;
