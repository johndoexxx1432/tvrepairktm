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
      <img
        src="https://picsum.photos/seed/404page/300/300"
        alt="Confused Robot"
        className="w-64 h-64 mb-8 rounded-full shadow-lg"
      />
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
