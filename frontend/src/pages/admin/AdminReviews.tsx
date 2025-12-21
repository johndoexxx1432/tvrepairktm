import React, { useEffect, useState, useCallback, useContext, createContext, useMemo } from "react";

import { useAdmin } from "@/contexts/AdminContext";
import StarRating from "../../components/StarRating";

const AdminReviews: React.FC = () => {
  const { reviews, deleteReviewAsAdmin } = useAdmin();

  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [reviews]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this review permanently?')) {
      deleteReviewAsAdmin(id);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Manage Reviews</h2>

      <div className="space-y-4 max-h-[70vh] overflow-y-auto">
        {sortedReviews.map(review => (
          <div key={review.id} className="p-4 border rounded-md bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-500">
                  By {review.authorName} on {new Date(review.timestamp).toLocaleDateString()} for {review.targetType}
                  {review.targetType === 'general' && ` (${review.subject})`}
                  {review.targetType !== "general" && <span className="font-mono text-blue-600"> {review.targetId}</span>}
                </p>
                {review.authorEmail && <p className="text-xs text-gray-500">Contact: {review.authorEmail}</p>}
                <StarRating rating={review.rating} readOnly />
              </div>
              <div className="flex items-center space-x-2">
                <button onClick={() => handleDelete(review.id)} className="text-xs bg-red-500 text-white py-1 px-2 rounded">Delete</button>
              </div>
            </div>
            <p className="text-sm text-gray-700 mt-2">{review.comment}</p>
          </div>
        ))}
        {sortedReviews.length === 0 && <p className="text-center text-gray-500 py-4">No reviews found.</p>}
      </div>
    </div>
  );
};

export default AdminReviews;
