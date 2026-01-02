import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { Review } from '../types';
import StarRating from './StarRating';

interface ReviewListProps {
  reviews: Review[];
}

const ReviewList: React.FC<ReviewListProps> = ({ reviews }) => {
  if (reviews.length === 0) {
    return <p className="text-gray-600 text-center py-4">No reviews yet.</p>;
  }

  return (
    <div className="space-y-6">
      {reviews.map(review => (
        <div key={review.id} className="border-b pb-6 last:border-b-0">
          <div className="flex items-center mb-2">
            <StarRating rating={review.rating} readOnly />
          </div>
          <p className="text-sm text-gray-500 mb-2">
            By {review.authorName} on {new Date(review.timestamp).toLocaleDateString()}
          </p>
          <p className="text-gray-700 leading-relaxed">{review.comment}</p>
        </div>
      ))}
    </div>
  );
};

export default ReviewList;