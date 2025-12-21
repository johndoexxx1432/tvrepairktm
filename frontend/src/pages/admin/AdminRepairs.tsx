import React, { useEffect, useState, useCallback, useContext, createContext, useMemo } from "react";

import { Link } from "react-router-dom";
import { useAdmin } from "@/contexts/AdminContext";
import { RepairRequest } from "../../types";
import { REPAIR_STATUS_OPTIONS } from "../../constants";
import AdminRepairFormModal from "./components/AdminRepairFormModal";
import AdminRepairViewModal from "./components/AdminRepairViewModal";
import Pagination from "../../components/Pagination";
import { useData } from "@/contexts/DataContext";

const AdminRepairs: React.FC = () => {
  const { 
    repairRequests, 
    adminDeleteRepairRequestInContext 
  } = useAdmin();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<RepairRequest | null>(null);
  const [viewingRequest, setViewingRequest] = useState<RepairRequest | null>(null);

  const [filters, setFilters] = useState({ query: "", status: "" });
  const [sortConfig, setSortConfig] = useState<{ key: keyof RepairRequest; direction: "asc" | "desc" }>({ key: "submissionDate", direction: "desc" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleFilterChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredData = useMemo(() => {
    return repairRequests.filter(req => {
      const queryMatch = filters.query ? 
        req.id.includes(filters.query) ||
        req.userName.toLowerCase().includes(filters.query.toLowerCase()) || 
        (req.contactNumber || "").toLowerCase().includes(filters.query.toLowerCase()) ||
        (req.model || "").toLowerCase().includes(filters.query.toLowerCase()) : 
        true;
      const statusMatch = filters.status ? req.status === filters.status : true;
      return queryMatch && statusMatch;
    });
  }, [repairRequests, filters]);

  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === "asc" ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedData, currentPage]);
  
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);

  const requestSort = (key: keyof RepairRequest) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const openModal = (request?: RepairRequest) => {
    setEditingRequest(request || null);
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setEditingRequest(null);
    setIsModalOpen(false);
  }

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this repair request?")) {
      await adminDeleteRepairRequestInContext(id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Manage Repair Records</h2>
        <button onClick={() => openModal()} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">Add New Repair</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input type="text" name="query" placeholder="Search by ID, name, contact, or TV model..." value={filters.query} onChange={handleFilterChange} className="p-2 border rounded-md" />
        <select name="status" value={filters.status} onChange={handleFilterChange} className="p-2 border rounded-md">
          <option value="">All Statuses</option>
          {REPAIR_STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full bg-white divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th onClick={() => requestSort("userName")} className="px-4 py-2 text-left cursor-pointer">Customer</th>
              <th onClick={() => requestSort("brand")} className="px-4 py-2 text-left cursor-pointer">TV Brand</th>
              <th onClick={() => requestSort("status")} className="px-4 py-2 text-left cursor-pointer">Status</th>
              <th onClick={() => requestSort("submissionDate")} className="px-4 py-2 text-left cursor-pointer">Submitted</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedData.map(req => (
              <tr key={req.id}>
                <td className="px-4 py-2">{req.userName}</td>
                <td className="px-4 py-2">{req.brand}</td>
                <td className="px-4 py-2">{req.status}</td>
                <td className="px-4 py-2">{new Date(req.submissionDate).toLocaleDateString()}</td>
                <td className="px-4 py-2 space-x-2">
                  <button onClick={() => setViewingRequest(req)} className="text-blue-600 hover:underline text-xs">View</button>
                  <button onClick={() => openModal(req)} className="text-yellow-600 hover:underline text-xs">Edit</button>
                  <button onClick={() => handleDelete(req.id)} className="text-red-600 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />

      <AdminRepairFormModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        editingRequest={editingRequest}
        onSubmitSuccess={closeModal}
      />
      
      <AdminRepairViewModal
        viewingRequest={viewingRequest}
        onClose={() => setViewingRequest(null)}
      />
    </div>
  );
};

export default AdminRepairs;
