import React, { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/contexts/AdminContext";
import { RepairRequest } from "../../types";
import { REPAIR_STATUS_OPTIONS } from "../../constants";
import AdminRepairFormModal from "./components/AdminRepairFormModal";
import AdminRepairViewModal from "./components/AdminRepairViewModal";
import Pagination from "../../components/Pagination";
import * as api from "../../services/apiService";
import { formatPreferredPickupTime, getPickupNavigationUrl } from "../../utils/repairDisplay";
import { useSearchParams } from "react-router-dom";

const formatCurrency = (value?: number) =>
  typeof value === "number" ? value.toLocaleString() : "-";

const getCoordinateValue = (
  coordinates: RepairRequest["pickupCoordinates"],
  key: "latitude" | "longitude",
) => {
  if (!coordinates || typeof coordinates !== "object") return "";
  const value = coordinates[key];
  return typeof value === "number" ? value : "";
};

const AdminRepairs: React.FC = () => {
  const { repairRequests, adminDeleteRepairRequestInContext, refetchData } = useAdmin();
  const [searchParams, setSearchParams] = useSearchParams();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<RepairRequest | null>(
    null,
  );
  const [viewingRequest, setViewingRequest] = useState<RepairRequest | null>(
    null,
  );

  const [filters, setFilters] = useState({
    query: "",
    status: "",
    startDate: "",
    endDate: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const itemsPerPage = 12;

  const handleFilterChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({ query: "", status: "", startDate: "", endDate: "" });
    setCurrentPage(1);
  };

  const filteredData = useMemo(() => {
    return repairRequests.filter((req) => {
      const query = filters.query.trim().toLowerCase();
      const normalizedQuery = query.replace(/\D/g, "");
      const normalizedContact = (req.contactNumber || "").replace(/\D/g, "");
      const queryMatch = query
        ? [
            req.id,
            req.ticketNo,
            req.userName,
            req.contactNumber,
            req.pickupAddress,
            req.issueDescription,
            req.brand,
            req.model,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query)) ||
          (normalizedQuery.length > 0 &&
            normalizedContact.includes(normalizedQuery))
        : true;

      const statusMatch = filters.status ? req.status === filters.status : true;

      const dateValue = new Date(req.submissionDate);
      const startDate = filters.startDate
        ? new Date(`${filters.startDate}T00:00:00`)
        : null;
      const endDate = filters.endDate
        ? new Date(`${filters.endDate}T23:59:59`)
        : null;
      const startMatch = startDate ? dateValue >= startDate : true;
      const endMatch = endDate ? dateValue <= endDate : true;

      return queryMatch && statusMatch && startMatch && endMatch;
    });
  }, [repairRequests, filters]);

  const sortedData = useMemo(
    () =>
      [...filteredData].sort(
        (a, b) =>
          new Date(b.submissionDate).getTime() -
          new Date(a.submissionDate).getTime(),
      ),
    [filteredData],
  );

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedData, currentPage]);

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);

  const openModal = (request?: RepairRequest) => {
    setEditingRequest(request || null);
    setIsModalOpen(true);
  };

  const markViewed = async (request: RepairRequest) => {
    if (request.adminViewedAt) return;
    await api.adminMarkRepairViewed(request.id);
    await refetchData();
  };

  const openView = async (request: RepairRequest) => {
    setViewingRequest(request);
    await markViewed(request);
  };

  const closeModal = () => {
    setEditingRequest(null);
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this work record?")) {
      await adminDeleteRepairRequestInContext(id);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const rows = await api.adminFetchRepairExportData(filters);

      const exportRows = rows.map((req: RepairRequest, idx: number) => ({
        SN: idx + 1,
        "Ticket No": req.ticketNo || req.id,
        "Submitted Date": new Date(req.submissionDate).toLocaleDateString(),
        "Customer Name": req.userName,
        "Contact Number": req.contactNumber || "",
        "Pickup Address": req.pickupAddress || "",
        "Pickup Latitude": getCoordinateValue(
          req.pickupCoordinates,
          "latitude",
        ),
        "Pickup Longitude": getCoordinateValue(
          req.pickupCoordinates,
          "longitude",
        ),
        "TV Type": req.tvType || "",
        Brand: req.brand || "",
        Model: req.model || "",
        "Issue / Matter": req.issueDescription || "",
        "Issue Image Links": (req.issueImageUrls || []).join(" | "),
        "Preferred Pickup Time": formatPreferredPickupTime(req.preferredPickupTime),
        "Notification Preference": req.notificationPreference || "",
        "Delivery Option": req.deliveryOption || "",
        Status: req.status,
        "Estimated Cost (NPR)": req.estimatedCost ?? "",
        "Actual Cost (NPR)": req.actualCost ?? "",
        "Paid Amount (NPR)": req.paidAmount ?? "",
        "Balance Amount (NPR)": req.balanceAmount ?? "",
        "Payment Status": req.paymentStatus || "",
        "Admin Notes": (req.adminNotes || req.internalNotes || "")
          .replace(/\s+/g, " ")
          .trim(),
      }));

      const headers = Object.keys(
        exportRows[0] || {
          SN: "",
          "Ticket No": "",
          "Submitted Date": "",
          "Customer Name": "",
          "Contact Number": "",
          "Pickup Address": "",
          "Pickup Latitude": "",
          "Pickup Longitude": "",
          "TV Type": "",
          Brand: "",
          Model: "",
          "Issue / Matter": "",
          "Issue Image Links": "",
          "Preferred Pickup Time": "",
          "Notification Preference": "",
          "Delivery Option": "",
          Status: "",
          "Estimated Cost (NPR)": "",
          "Actual Cost (NPR)": "",
          "Paid Amount (NPR)": "",
          "Balance Amount (NPR)": "",
          "Payment Status": "",
          "Admin Notes": "",
        },
      );
      const csv = [
        headers.join(","),
        ...exportRows.map((row: Record<string, string | number>) =>
          headers
            .map((header) => {
              const value = row[header] ?? "";
              return `"${String(value).replace(/"/g, '""')}"`;
            })
            .join(","),
        ),
      ].join("\n");

      const csvWithBom = `\uFEFF${csv}`;
      const blob = new Blob([csvWithBom], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `work-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    const repairId = searchParams.get("repairId");
    if (!repairId || viewingRequest) return;
    const match = repairRequests.find((r) => r.id === repairId);
    if (match) {
      openView(match);
      searchParams.delete("repairId");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, repairRequests, viewingRequest]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-xl font-semibold">Admin Work Ledger</h2>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 disabled:opacity-70"
          >
            {isExporting ? "Exporting..." : "Export CSV"}
          </button>
          <button
            onClick={() => openModal()}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Add Work Record
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="text"
          name="query"
          placeholder="Search ticket, customer, contact number, address, issue"
          value={filters.query}
          onChange={handleFilterChange}
          className="p-2 border rounded-md lg:col-span-2"
        />
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className="p-2 border rounded-md"
        >
          <option value="">All Statuses</option>
          {REPAIR_STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          name="startDate"
          value={filters.startDate}
          onChange={handleFilterChange}
          className="p-2 border rounded-md"
        />
        <input
          type="date"
          name="endDate"
          value={filters.endDate}
          onChange={handleFilterChange}
          className="p-2 border rounded-md"
        />
      </div>

      <div className="flex justify-end">
        <button
          onClick={clearFilters}
          className="text-sm px-3 py-1.5 border rounded-md hover:bg-gray-50"
        >
          Clear Filters
        </button>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full bg-white divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left">SN</th>
              <th className="px-3 py-2 text-left">Date</th>
              <th className="px-3 py-2 text-left">Customer Name</th>
              <th className="px-3 py-2 text-left">Contact</th>
              <th className="px-3 py-2 text-left">Address</th>
              <th className="px-3 py-2 text-left">Issue/Matter</th>
              <th className="px-3 py-2 text-left">Status</th>
              <th className="px-3 py-2 text-right">Estimated</th>
              <th className="px-3 py-2 text-right">Actual</th>
              <th className="px-3 py-2 text-right">Paid</th>
              <th className="px-3 py-2 text-right">Balance</th>
              <th className="px-3 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedData.map((req) => {
              const pickupNavigationUrl = getPickupNavigationUrl(req);

              return (
                <tr key={req.id}>
                  <td className="px-3 py-2">{req.ticketNo || req.id}</td>
                  <td className="px-3 py-2">
                    {new Date(req.submissionDate).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2">{req.userName} {!req.adminViewedAt && <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">New</span>}</td>
                  <td className="px-3 py-2">{req.contactNumber || "-"}</td>
                  <td
                    className="px-3 py-2 max-w-[16rem] truncate"
                    title={req.pickupAddress}
                  >
                    {req.pickupAddress || "-"}
                  </td>
                  <td
                    className="px-3 py-2 max-w-[20rem] truncate"
                    title={req.issueDescription}
                  >
                    {req.issueDescription}
                  </td>
                  <td className="px-3 py-2">{req.status}</td>
                  <td className="px-3 py-2 text-right">
                    {formatCurrency(req.estimatedCost)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {formatCurrency(req.actualCost)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {formatCurrency(req.paidAmount)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {formatCurrency(req.balanceAmount)}
                  </td>
                  <td className="px-3 py-2 space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => openView(req)}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      View
                    </button>
                    {pickupNavigationUrl && (
                      <a
                        href={pickupNavigationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline text-xs"
                      >
                        Navigate
                      </a>
                    )}
                    <button
                      onClick={() => openModal(req)}
                      className="text-yellow-600 hover:underline text-xs"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(req.id)}
                      className="text-red-600 hover:underline text-xs"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {paginatedData.length === 0 && (
          <p className="text-center text-gray-500 py-6">
            No ledger records found.
          </p>
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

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
