import React, { useEffect, useState, useCallback, useContext, createContext, useMemo } from "react";


import { useData } from "@/contexts/DataContext";
import LoadingSpinner from "../components/LoadingSpinner";
import StarRating from "../components/StarRating";
import { Review } from "../types";

const ReviewCard: React.FC<{ review: Review }> = ({ review }) => {
    const getSubjectText = () => {
        if (review.targetType === 'general' && review.subject) {
            return review.subject;
        }
        return `Review for ${review.targetType}`;
    }
    
    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full">
            <div className="flex justify-between items-start mb-2">
                <div>
                    <p className="text-xs text-gray-500">{getSubjectText()}</p>
                </div>
                <StarRating rating={review.rating} readOnly />
            </div>
            <p className="text-gray-700 leading-relaxed flex-grow my-2">
                {review.comment}
            </p>
            <div className="mt-4 pt-3 border-t border-gray-100 text-right">
                <p className="text-sm font-medium text-gray-800">- {review.authorName}</p>
                <p className="text-xs text-gray-500">{new Date(review.timestamp).toLocaleDateString()}</p>
            </div>
        </div>
    );
};


const AllReviewsPage: React.FC = () => {
    const { reviews, isLoading } = useData();
    const [ratingFilter, setRatingFilter] = useState(0); // 0 for all
    const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'product', 'repair', 'general'

    const sortedReviews = useMemo(() => {
        return reviews.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [reviews]);
    
    const filteredReviews = useMemo(() => {
        return sortedReviews.filter(review => {
            const ratingMatch = ratingFilter === 0 || review.rating === ratingFilter;
            const typeMatch = typeFilter === 'all' || review.targetType === typeFilter;
            return ratingMatch && typeMatch;
        });
    }, [sortedReviews, ratingFilter, typeFilter]);

    if (isLoading && reviews.length === 0) {
        return <LoadingSpinner />;
    }

    return (
        <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 min-h-screen">
            <div className="container mx-auto">
                <header className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-800">Customer Reviews</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                        See what our valued customers have to say about our products and services.
                    </p>
                </header>
                
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-8 flex flex-col sm:flex-row gap-4 items-center justify-center">
                    <div className="flex items-center space-x-2">
                        <label htmlFor="typeFilter" className="text-sm font-medium">Filter by Type:</label>
                        <select id="typeFilter" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="p-2 border border-gray-300 rounded-md text-sm">
                            <option value="all">All</option>
                            <option value="product">Products</option>
                            <option value="repair">Repairs</option>
                            <option value="general">General</option>
                        </select>
                    </div>
                     <div className="flex items-center space-x-2">
                        <label htmlFor="ratingFilter" className="text-sm font-medium">Filter by Rating:</label>
                        <select id="ratingFilter" value={ratingFilter} onChange={e => setRatingFilter(Number(e.target.value))} className="p-2 border border-gray-300 rounded-md text-sm">
                            <option value="0">All Stars</option>
                            <option value="5">5 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="2">2 Stars</option>
                            <option value="1">1 Star</option>
                        </select>
                    </div>
                </div>

                {filteredReviews.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredReviews.map(review => (
                            <ReviewCard key={review.id} review={review} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center bg-white p-12 rounded-lg shadow">
                        <h3 className="text-xl font-semibold text-gray-700">No Reviews Found</h3>
                        <p className="text-gray-500 mt-2">
                            No reviews match your current filters. Try selecting a different category.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AllReviewsPage;
