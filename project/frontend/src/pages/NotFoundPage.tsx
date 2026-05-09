import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const NotFoundPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      navigate("/profile", { replace: true });
    }
  }, [currentUser, navigate]);

  const fallbackRoute = currentUser ? "/profile" : "/";
  const fallbackLabel = currentUser ? "Go to Profile" : "Go to Homepage";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-center px-4">
      <div className="w-64 h-64 mb-8 rounded-full bg-gradient-to-br from-indigo-100 via-white to-red-100 shadow-lg flex items-center justify-center" aria-hidden="true">
        <div className="relative h-32 w-40 rounded-2xl border-4 border-slate-700 bg-white shadow-inner">
          <div className="absolute -top-5 left-1/2 h-5 w-1 -translate-x-1/2 bg-slate-700" />
          <div className="absolute -top-8 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-red-500" />
          <div className="absolute left-8 top-10 h-4 w-4 rounded-full bg-slate-700" />
          <div className="absolute right-8 top-10 h-4 w-4 rounded-full bg-slate-700" />
          <div className="absolute bottom-8 left-1/2 h-1.5 w-16 -translate-x-1/2 rounded-full bg-slate-300" />
        </div>
      </div>
      <h1 className="text-6xl font-bold text-red-500 mb-4">404</h1>
      <h2 className="text-3xl font-semibold text-gray-800 mb-6">Oops! Page Not Found.</h2>
      <p className="text-lg text-gray-600 mb-8 max-w-md">
        It seems the page you&apos;re looking for has taken a day off or never existed. Let&apos;s get you back on track!
      </p>
      <Link
        to={fallbackRoute}
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg text-lg shadow-md transition duration-300"
      >
        {fallbackLabel}
      </Link>
    </div>
  );
};

export default NotFoundPage;
