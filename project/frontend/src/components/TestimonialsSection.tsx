import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { Link } from "react-router-dom";
import StarRating from "./StarRating";
import { Review } from "../types";
import { useData } from "@/contexts/DataContext";

const TestimonialCard: React.FC<{ review: Review }> = ({ review }) => {
    const getSubjectText = () => {
        if (review.targetType === 'general' && review.subject) {
            return review.subject;
        }
        return `on ${review.targetType}`;
    }

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full">
            <div className="mb-3">
                <StarRating rating={review.rating} readOnly />
            </div>
            <p className="text-gray-600 italic flex-grow">
                "{review.comment}"
            </p>
            <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="font-semibold">- {review.authorName}</p>
                <p className="text-xs text-gray-500">
                    {new Date(review.timestamp).toLocaleDateString()} | {getSubjectText()}
                </p>
            </div>
        </div>
    );
};

const TestimonialsSection: React.FC = () => {
  const { reviews } = useData();

  const latestReviews = reviews
    .filter(r => r.comment)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 3);

  return (
    <section className="py-12 md:py-16 px-4 bg-white">
      <div className="container mx-auto text-center">
        <h2 className="text-2xl md:text-2xl font-bold mb-7">What Our Customers Say</h2>

        {latestReviews.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-8 text-left">
            {latestReviews.map(review => (
                <TestimonialCard key={review.id} review={review} />
            ))}
          </div>
        ) : (
            <p className="text-gray-600">No reviews yet. Be the first to leave one!</p>
        )}

        <div className="mt-12 flex flex-wrap items-center gap-4">
  {/* See All Reviews link */}
  <Link
    to="/reviews"
    className="
      text-base sm:text-lg md:text-xl   /* responsive font */
      text-blue-600 font-semibold
      hover:underline
    "
  >
    See All Reviews &rarr;
  </Link>

  {/* Leave a Review button */}
  <Link
    to="/leave-review"
    className="
      bg-blue-600 hover:bg-blue-700 text-white italic
      text-sm sm:text-base md:text-lg  /* responsive font */
      py-2 px-4 sm:py-3 sm:px-6        /* responsive padding */
      rounded-2xl shadow-sm border border-slate-200
      transition duration-300
    "
  >
    Leave a Review
  </Link>
</div>

      </div>
    </section>
  );
};

export default TestimonialsSection;
