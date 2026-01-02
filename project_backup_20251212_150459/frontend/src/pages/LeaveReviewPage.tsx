import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import GeneralReviewForm from '../components/GeneralReviewForm';
import { useData } from '../contexts/DataContext';

const LeaveReviewPage: React.FC = () => {
    const { refetchData } = useData();
    return (
        <div className="container mx-auto py-12 px-4">
            <header className="text-center mb-8">
                <h1 className="text-4xl font-bold text-gray-800">Leave a Review</h1>
                <p className="mt-2 text-lg text-gray-600">We value your feedback! Let us know how we're doing.</p>
            </header>
            <div className="max-w-xl mx-auto bg-white p-8 rounded-lg shadow-xl">
                <GeneralReviewForm onSubmitSuccess={refetchData} />
            </div>
        </div>
    );
};

export default LeaveReviewPage;
