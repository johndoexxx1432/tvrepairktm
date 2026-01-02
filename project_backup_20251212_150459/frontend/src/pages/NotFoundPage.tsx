import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-center px-4">
      <img src="https://picsum.photos/seed/404page/300/300" alt="Confused Robot" className="w-64 h-64 mb-8 rounded-full shadow-lg" />
      <h1 className="text-6xl font-bold text-red-500 mb-4">404</h1>
      <h2 className="text-3xl font-semibold text-gray-800 mb-6">Oops! Page Not Found.</h2>
      <p className="text-lg text-gray-600 mb-8 max-w-md">
        It seems the page you're looking for has taken a day off or never existed. Let's get you back on track!
      </p>
      <Link
        to="/"
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg text-lg shadow-md transition duration-300"
      >
        Go to Homepage
      </Link>
    </div>
  );
};

export default NotFoundPage;
