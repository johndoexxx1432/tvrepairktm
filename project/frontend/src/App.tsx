import React, { Suspense, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";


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
import ErrorBoundary from "./components/ErrorBoundary";
import ServiceWorkerNavigationBridge from "./components/ServiceWorkerNavigationBridge";
import { RouteSEO } from "./seo/SEO";

import { useAuth } from "./contexts/AuthContext";
import { useContent } from "./contexts/ContentContext";
import { useData } from "./contexts/DataContext";

const HomePage = React.lazy(() => import("./pages/HomePage"));
const RepairPage = React.lazy(() => import("./pages/RepairPage"));
const TrackRepairPage = React.lazy(() => import("./pages/TrackRepairPage"));
const AboutUsPage = React.lazy(() => import("./pages/AboutUsPage"));
const ServicesPage = React.lazy(() => import("./pages/ServicesPage"));
const ServiceLandingPage = React.lazy(() => import("./pages/ServiceLandingPage"));
const WhyChooseUsPage = React.lazy(() => import("./pages/WhyChooseUsPage"));
const ContactPage = React.lazy(() => import("./pages/ContactPage"));
const FAQPage = React.lazy(() => import("./pages/FAQPage"));
const BlogPage = React.lazy(() => import("./pages/BlogPage"));
const BlogPostDetailPage = React.lazy(() => import("./pages/BlogPostDetailPage"));
const TipsPage = React.lazy(() => import("./pages/TipsPage"));
const WorksPage = React.lazy(() => import("./pages/WorksPage"));
const RecordsPage = React.lazy(() => import("./pages/RecordsPage"));
const ProductsPage = React.lazy(() => import("./pages/ProductsPage"));
const ProductDetailPage = React.lazy(() => import("./pages/ProductDetailPage"));
const LoginPage = React.lazy(() => import("./pages/LoginPage"));
const ProfilePage = React.lazy(() => import("./pages/ProfilePage"));
const SettingsPage = React.lazy(() => import("./pages/SettingsPage"));
const ChangePasswordPage = React.lazy(() => import("./pages/ChangePasswordPage"));
const ForgotPasswordPage = React.lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = React.lazy(() => import("./pages/ResetPasswordPage"));
const PrivacyPolicyPage = React.lazy(() => import("./pages/PrivacyPolicyPage"));
const TermsOfUsePage = React.lazy(() => import("./pages/TermsOfUsePage"));
const WarrantyInfoPage = React.lazy(() => import("./pages/WarrantyInfoPage"));
const CareersPage = React.lazy(() => import("./pages/CareersPage"));
const NotFoundPage = React.lazy(() => import("./pages/NotFoundPage"));
const AdminLayout = React.lazy(() => import("./pages/admin/AdminLayout"));
const NotificationsPage = React.lazy(() => import("./pages/NotificationsPage"));

const RouteLoadingFallback = () => (
  <div className="flex min-h-[40vh] w-full items-center justify-center px-4 py-16" role="status" aria-live="polite">
    <div className="flex items-center gap-3 rounded-full border border-blue-100 bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-sm">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" aria-hidden />
      Loading page...
    </div>
  </div>
);

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { currentUser, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingSpinner size="sm" label="Checking session..." />;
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


  const isHydrating = contentLoading || dataLoading;

  const routedContent = (
    <ErrorBoundary resetKey={location.pathname} title="This page could not be displayed.">
      <Suspense fallback={<RouteLoadingFallback />}>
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
        <Route path="/services/:slug" element={<ServiceLandingPage />} />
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
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-of-use" element={<TermsOfUsePage />} />
        <Route path="/warranty" element={<WarrantyInfoPage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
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
      </Suspense>
    </ErrorBoundary>
  );

  return (
    <>
      <RouteSEO />
      <ServiceWorkerNavigationBridge />
      <ScrollToTop />
      {isHydrating && (
        <div className="fixed inset-x-0 top-0 z-[60] h-1 overflow-hidden bg-blue-100" aria-label="Refreshing app data">
          <div className="h-full w-1/3 animate-pulse rounded-r-full bg-blue-600" />
        </div>
      )}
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
