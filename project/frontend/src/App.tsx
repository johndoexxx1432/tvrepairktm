import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";

import { subscribeUser } from "./services/pushService";

import { Navbar } from "./components/Navbar";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import FooterSidebar from "./components/FooterSidebar";
import BackToTopButton from "./components/BackToTopButton";
import GlobalSearchModal from "./components/GlobalSearchModal";
import ScrollToTop from "./components/ScrollToTop";
import InstallAppBanner from "./components/InstallAppBanner";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import LoadingSpinner from "./components/LoadingSpinner";
import OfflineBanner from "./components/OfflineBanner";

import HomePage from "./pages/HomePage";
import RepairPage from "./pages/RepairPage";
import TrackRepairPage from "./pages/TrackRepairPage";
import AboutUsPage from "./pages/AboutUsPage";
import ServicesPage from "./pages/ServicesPage";
import WhyChooseUsPage from "./pages/WhyChooseUsPage";
import ContactPage from "./pages/ContactPage";
import FAQPage from "./pages/FAQPage";
import BlogPage from "./pages/BlogPage";
import BlogPostDetailPage from "./pages/BlogPostDetailPage";
import TipsPage from "./pages/TipsPage";
import WorksPage from "./pages/WorksPage";
import RecordsPage from "./pages/RecordsPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import NotFoundPage from "./pages/NotFoundPage";
import AdminLayout from "./pages/admin/AdminLayout";

import { useAuth } from "./contexts/AuthContext";
import { useContent } from "./contexts/ContentContext";
import { useData } from "./contexts/DataContext";

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { currentUser, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingSpinner />;
  if (!currentUser) {
    return <Navigate to={`/login?redirect=${location.pathname}`} replace />;
  }
  return children;
};

const App: React.FC = () => {
  const { isLoading: contentLoading } = useContent();
  const { isLoading: dataLoading } = useData(); 
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    subscribeUser();
  }, []);

  if (contentLoading || dataLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }
  
  const routedContent = (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile/:id"
        element={
          <ProtectedRoute>
            <Navigate to="/profile" replace />
          </ProtectedRoute>
        }
      />
      <Route path="/repair" element={<RepairPage />} />
      <Route path="/track" element={<TrackRepairPage />} />
      <Route path="/track/:id" element={<TrackRepairPage />} />
      <Route path="/about" element={<AboutUsPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/faq" element={<FAQPage />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:postId" element={<BlogPostDetailPage />} />
      <Route path="/tips" element={<TipsPage />} />
      <Route path="/works" element={<WorksPage />} />
      <Route path="/records" element={<RecordsPage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:productId" element={<ProductDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/change-password"
        element={
          <ProtectedRoute>
            <ChangePasswordPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );

  return (
    <>
      <ScrollToTop />
      <Navbar onSearchClick={() => setSearchOpen(true)} />
       
            {isAdminRoute ? (
        <div className="bg-gray-50" style={{ paddingTop: "calc(var(--navbar-height, 112px) + 12px)" }}>
         <main className="min-h-screen">{routedContent}</main>
        </div>
      ) : (
        <div className="bg-gray-50 overflow-x-hidden" style={{ paddingTop: "calc(var(--navbar-height, 112px) + 12px)" }}>
          <div className="w-full max-w-screen-2xl mx-auto grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_240px] xl:grid-cols-[280px_minmax(0,1fr)_280px] gap-8 px-4 sm:px-6 lg:px-8 pb-12 items-start lg:h-[calc(100vh-112px)] lg:overflow-hidden">
            <FooterSidebar />

            <main className="min-h-screen order-1 lg:order-2 w-full lg:h-full lg:overflow-y-auto">{routedContent}</main>

            <Sidebar />
          </div>
        </div>
      )}

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <BackToTopButton />
      <InstallAppBanner />
      <PWAInstallPrompt />
      <OfflineBanner />
      <Footer />
    </>
  );
};

export default App;
