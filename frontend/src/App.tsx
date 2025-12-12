// frontend/src/App.tsx

import React, { useEffect, useState } from "react";

import { subscribeUser } from "./services/pushService";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import { HashRouter, Routes, Route, useLocation, Navigate, Link } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import FooterSidebar from "./components/FooterSidebar";
import RepairPage from "./pages/RepairPage";
import HomePage from "./pages/HomePage";
import TrackRepairPage from "./pages/TrackRepairPage";
import AdminLayout from "./pages/admin/AdminLayout";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import AboutUsPage from "./pages/AboutUsPage";
import ServicesPage from "./pages/ServicesPage";
import ContactPage from "./pages/ContactPage";
import FAQPage from "./pages/FAQPage";
import BlogPage from "./pages/BlogPage";
import BlogPostDetailPage from "./pages/BlogPostDetailPage";
import WarrantyInfoPage from "./pages/WarrantyInfoPage";
import CareersPage from "./pages/CareersPage";
import WhyChooseUsPage from "./pages/WhyChooseUsPage";
import SettingsPage from "./pages/SettingsPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsOfUsePage from "./pages/TermsOfUsePage";
import TipsPage from "./pages/TipsPage";
import RecordsPage from "./pages/RecordsPage";
import LeaveReviewPage from "./pages/LeaveReviewPage";
import AllReviewsPage from "./pages/AllReviewsPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ContentProvider, useContent } from "./contexts/ContentContext";
import { DataProvider, useData } from "./contexts/DataContext";
import { AdminProvider } from "./contexts/AdminContext";
import { SettingsProvider } from "./contexts/SettingsContext";
import { ToastProvider } from "./contexts/ToastContext";
import { PWAProvider } from "./contexts/PWAContext";

import BackToTopButton from "./components/BackToTopButton";
import LoadingSpinner from "./components/LoadingSpinner";
import GlobalSearchModal from "./components/GlobalSearchModal";
import ScrollToTop from "./components/ScrollToTop";
import InstallAppBanner from "./components/InstallAppBanner"; // <— you were using this but not importing it

// ---------------- Protected Routes ----------------

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedAdminRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAdmin, currentUser, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!currentUser) {
    return <Navigate to={`/login?redirect=${location.pathname}`} replace />;
  }

  if (isAdmin) {
    return <>{children}</>;
  } else {
    return <Navigate to="/" replace />;
  }
};

const ProtectedUserRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { currentUser, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!currentUser) {
    return <Navigate to={`/login?redirect=${location.pathname}`} replace />;
  }

  return <>{children}</>;
};

// ---------------- Notifications Page ----------------

const AllNotificationsPage: React.FC = () => {
  const {
    notifications,
    markNotificationAsRead,
    markAllCurrentUserNotificationsAsRead,
    unreadNotificationCount,
  } = useData();

  const sortedNotifications = [...notifications].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);
    const minutes = Math.floor(diffInSeconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "Just now";
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">All Notifications</h1>
        {unreadNotificationCount > 0 && (
          <button
            onClick={markAllCurrentUserNotificationsAsRead}
            className="text-sm text-blue-600 hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>
      {sortedNotifications.length === 0 ? (
        <p className="text-center text-gray-500 py-10">You have no notifications yet.</p>
      ) : (
        <ul className="space-y-3">
          {sortedNotifications.map((notification) => (
            <li
              key={notification.id}
              className={`p-4 rounded-lg shadow border ${
                !notification.isRead
                  ? "bg-blue-50 border-blue-200"
                  : "bg-white border-gray-200"
              }`}
            >
              <Link
                to={notification.link || "#"}
                onClick={() => {
                  if (!notification.isRead) markNotificationAsRead(notification.id);
                }}
                className={notification.link ? "block" : "block pointer-events-none"}
              >
                <div className="flex items-start space-x-3">
                  {!notification.isRead && (
                    <span
                      className="mt-1 flex-shrink-0 h-2.5 w-2.5 rounded-full bg-blue-500"
                      aria-hidden="true"
                    ></span>
                  )}
                  <div
                    className={`flex-1 ${
                      notification.isRead && !notification.link ? "pl-[1.25rem]" : ""
                    } ${notification.isRead && notification.link ? "pl-[1.25rem]" : ""}`}
                  >
                    <p
                      className={`text-md font-semibold ${
                        !notification.isRead ? "text-blue-700" : "text-gray-800"
                      }`}
                    >
                      {notification.title}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {formatTimeAgo(notification.timestamp)}
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// ---------------- AppContent ----------------

const AppContent: React.FC = () => {
  const { isLoading: isContentLoading } = useContent();
  const { isLoading: isDataLoading } = useData();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const handleToggleSearchModal = () => {
    setIsSearchModalOpen((prev) => !prev);
  };

  if (isContentLoading || isDataLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col">
      <Navbar onSearchClick={handleToggleSearchModal} />
      <div className="max-w-screen-2xl mx-auto flex-grow w-full px-4 py-6 grid grid-cols-1 lg:grid-cols-[192px_1fr_320px] gap-8">
        <FooterSidebar />

        <main className="flex-1 min-w-0 order-1 lg:order-2">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutUsPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
            <Route path="/repair" element={<RepairPage />} />
            <Route path="/track" element={<TrackRepairPage />} />
            <Route path="/track/:requestId" element={<TrackRepairPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:postId" element={<BlogPostDetailPage />} />
            <Route path="/tips" element={<TipsPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/warranty" element={<WarrantyInfoPage />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-use" element={<TermsOfUsePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

            <Route path="/records" element={<RecordsPage />} />
            <Route path="/leave-review" element={<LeaveReviewPage />} />
            <Route path="/reviews" element={<AllReviewsPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:productId" element={<ProductDetailPage />} />

            <Route
              path="/settings"
              element={
                <ProtectedUserRoute>
                  <SettingsPage />
                </ProtectedUserRoute>
              }
            />

            <Route
              path="/change-password"
              element={
                <ProtectedUserRoute>
                  <ChangePasswordPage />
                </ProtectedUserRoute>
              }
            />

            <Route
              path="/admin/*"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout />
                </ProtectedAdminRoute>
              }
            />

            <Route
              path="/all-notifications"
              element={
                <ProtectedUserRoute>
                  <AllNotificationsPage />
                </ProtectedUserRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <Sidebar />
      </div>

      <GlobalSearchModal isOpen={isSearchModalOpen} onClose={handleToggleSearchModal} />
      <BackToTopButton />
      <InstallAppBanner />
      <PWAInstallPrompt />
      <Footer />
    </div>
  );
};

// ---------------- Root App ----------------

const App: React.FC = () => {
  // Safe place to call subscribeUser
  useEffect(() => {
    subscribeUser();
  }, []);

  return (
    <HashRouter>
      <ScrollToTop />
      <ToastProvider>
        <AuthProvider>
          <SettingsProvider>
            <PWAProvider>
              <ContentProvider>
                <DataProvider>
                  <AdminProvider>
                    <AppContent />
                  </AdminProvider>
                </DataProvider>
              </ContentProvider>
            </PWAProvider>
          </SettingsProvider>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  );
};

export default App;
