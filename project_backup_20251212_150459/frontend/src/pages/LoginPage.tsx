import React, { useEffect, useState, useCallback, useContext, createContext } from "react";




import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import LoginForm from '../components/auth/LoginForm';
import RegistrationForm from '../components/auth/RegistrationForm';

const LoginPage: React.FC = () => {
  const { currentUser, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();
  
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser) {
        const searchParams = new URLSearchParams(location.search);
        const redirectPath = searchParams.get('redirect') || '/';
        addToast("You are already logged in. Redirecting...", "info");
        navigate(redirectPath, { replace: true });
    }
  }, [currentUser, navigate, location.search, addToast]);

  const handleSuccessfulLogin = () => {
    const searchParams = new URLSearchParams(location.search);
    const redirectPath = searchParams.get('redirect') || '/';
    // Toast is handled by AuthContext, so no need to add another one here.
    navigate(redirectPath, { replace: true });
  };

  const tabClasses = (tabName: 'login' | 'register') =>
    `w-1/2 py-3 text-center font-semibold cursor-pointer transition-colors border-b-2 ${
      activeTab === tabName ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
    }`;
  
  // While checking auth status or if user is found, show a loading/redirecting state
  if (isAuthLoading || currentUser) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-center px-4">
            <LoadingSpinner />
            <p className="mt-4 text-gray-600">Please wait...</p>
        </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-4 sm:p-8 rounded-xl shadow-2xl">
        <div className="flex border-b border-gray-200">
          <button onClick={() => setActiveTab('login')} className={tabClasses('login')}>Login</button>
          <button onClick={() => setActiveTab('register')} className={tabClasses('register')}>Register</button>
        </div>

        {activeTab === 'login' ? (
          <LoginForm onLoginSuccess={handleSuccessfulLogin} />
        ) : (
          <RegistrationForm onRegisterSuccess={handleSuccessfulLogin} />
        )}
      </div>
    </div>
  );
};

export default LoginPage;
