import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import RepairStatusCard from "../components/RepairStatusCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { RepairRequest, RepairStatus } from "../types";
import ReviewForm from "../components/ReviewForm";
import ReviewList from "../components/ReviewList";

const TrackRepairPage: React.FC = () => {
  const { getRepairRequestById, reviews, refetchData } = useData();
  const { currentUser } = useAuth();

  // ✅ Route param must match App.tsx: /track/:id
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryTicket = searchParams.get("ticket") || "";

  const [searchId, setSearchId] = useState<string>(id || queryTicket || "");
  const [trackedRequest, setTrackedRequest] = useState<RepairRequest | null | undefined>(undefined);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const repairReviews = reviews.filter(
    (r) => r.targetId === trackedRequest?.id && r.targetType === "repair"
  );

  const hasUserReviewed =
    !!currentUser &&
    reviews.some(
      (r) =>
        r.targetId === trackedRequest?.id &&
        r.targetType === "repair" &&
        r.userId === currentUser.id
    );

  const canReview =
    !!trackedRequest &&
    (trackedRequest.status === RepairStatus.DELIVERED ||
      trackedRequest.status === RepairStatus.READY);

  const handleSearchById = async (idToSearch: string) => {
    if (!idToSearch.trim()) {
      setTrackedRequest(undefined);
      return;
    }

    setIsSearching(true);
    setTrackedRequest(undefined);

    const foundRequest = await getRepairRequestById(idToSearch);

    if (foundRequest) {
      setTrackedRequest(foundRequest);

      // ✅ Keep URL synced (so refresh works)
      if (id !== idToSearch) {
        navigate(`/track/${idToSearch}`, { replace: true });
      }
    } else {
      setTrackedRequest(null);
    }

    setIsSearching(false);
  };

  // ✅ Auto-load details if URL already has /track/:id or /track?ticket=...
  useEffect(() => {
    const lookupId = id || queryTicket;
    if (lookupId) {
      setSearchId(lookupId);
      handleSearchById(lookupId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, queryTicket, currentUser]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchId.trim();
    if (!trimmed) return;

    // Go to /track/:id (TrackRepairPage will auto-load)
    navigate(`/track/${trimmed}`);
  };

  return (
    <div className="container mx-auto px-4 pb-12 pt-6 sm:pt-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center text-sm text-gray-600 hover:text-gray-800 group"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 mr-1 transition-transform group-hover:-translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <h1 className="text-3xl font-bold text-gray-600 text-center mb-7">
        Repair Status
      </h1>

      {/* ✅ Show search form ONLY when no id in URL */}
      {!id && !queryTicket && (
        <form onSubmit={handleFormSubmit} className="max-w-xl mx-auto mb-12 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <label htmlFor="searchId" className="block text-sm font-medium text-gray-700 mb-1">
            Enter Your Repair ID
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              id="searchId"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="e.g., 5001"
              className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50"
            >
              {isSearching ? "Searching..." : "Search"}
            </button>
          </div>
        </form>
      )}

      {isSearching && <LoadingSpinner />}

      {trackedRequest === null && !isSearching && (
        <p className="text-center text-red-500 text-lg">
          {`Repair ID "${searchId}" not found. Please check the ID and try again.`}
        </p>
      )}

      {trackedRequest && !isSearching && (
        <div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your Repair Status</h2>
          <RepairStatusCard request={trackedRequest} />

          {canReview && !hasUserReviewed && (
            <section className="mt-8 bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Leave a Review for this Service</h3>
              <ReviewForm targetId={trackedRequest.id} targetType="repair" onSubmitSuccess={refetchData} />
            </section>
          )}

          {repairReviews.length > 0 && (
            <section className="mt-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Reviews for this Service</h3>
              <ReviewList reviews={repairReviews} />
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default TrackRepairPage;
