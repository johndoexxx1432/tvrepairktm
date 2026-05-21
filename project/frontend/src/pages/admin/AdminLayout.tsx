import React, { Suspense, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AdjustmentsHorizontalIcon,
  Bars3CenterLeftIcon,
  BookOpenIcon,
  BriefcaseIcon,
  ChatBubbleLeftRightIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  CheckBadgeIcon,
  ClockIcon,
  CubeIcon,
  DocumentTextIcon,
  EnvelopeOpenIcon,
  HeartIcon,
  MegaphoneIcon,
  PaperAirplaneIcon,
  PencilSquareIcon,
  PhoneIcon,
  QuestionMarkCircleIcon,
  RectangleGroupIcon,
  ShieldCheckIcon,
  ShieldExclamationIcon,
  ShoppingBagIcon,
  SparklesIcon,
  XMarkIcon,
  UserGroupIcon,
  WrenchIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/contexts/AdminContext";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorBoundary from "../../components/ErrorBoundary";
import NotificationBell from "../../components/NotificationBell";

const AdminUsers = React.lazy(() => import("./AdminUsers"));
const AdminActivityLog = React.lazy(() => import("./AdminActivityLog"));
const AdminRepairs = React.lazy(() => import("./AdminRepairs"));
const AdminHeroSlides = React.lazy(() => import("./AdminHeroSlides"));
const AdminBlogPosts = React.lazy(() => import("./AdminBlogPosts"));
const AdminBlogComments = React.lazy(() => import("./AdminBlogComments"));
const AdminFAQs = React.lazy(() => import("./AdminFAQs"));
const AdminPageContentAbout = React.lazy(() => import("./AdminPageContentAbout"));
const AdminPageContentFAQ = React.lazy(() => import("./AdminPageContentFAQ"));
const AdminPageContentServices = React.lazy(() => import("./AdminPageContentServices"));
const AdminPageContentWhyChooseUs = React.lazy(() => import("./AdminPageContentWhyChooseUs"));
const AdminPageContentContact = React.lazy(() => import("./AdminPageContentContact"));
const AdminPageContentPrivacy = React.lazy(() => import("./AdminPageContentPrivacy"));
const AdminPageContentTerms = React.lazy(() => import("./AdminPageContentTerms"));
const AdminPageContentWarranty = React.lazy(() => import("./AdminPageContentWarranty"));
const AdminPageContentCareers = React.lazy(() => import("./AdminPageContentCareers"));
const AdminAppSettings = React.lazy(() => import("./AdminAppSettings"));
const AdminProducts = React.lazy(() => import("./AdminProducts"));
const AdminReviews = React.lazy(() => import("./AdminReviews"));
const AdminNewsletter = React.lazy(() => import("./AdminNewsletter"));
const AdminEmails = React.lazy(() => import("./AdminEmails"));
const AdminTopBarSettings = React.lazy(() => import("./AdminTopBarSettings"));


const AdminTabLoadingFallback = () => (
  <div className="flex min-h-[16rem] items-center justify-center rounded-2xl bg-white/80 px-4 py-10" role="status" aria-live="polite">
    <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" aria-hidden />
      Loading admin tools...
    </div>
  </div>
);

export type AdminTab =
  | "users"
  | "activityLog"
  | "repairs"
  | "products"
  | "heroSlides"
  | "blog"
  | "blogComments"
  | "faqs"
  | "faqPageContent"
  | "aboutUs"
  | "services"
  | "whyChooseUs"
  | "contact"
  | "privacyPolicy"
  | "termsOfUse"
  | "warrantyInfo"
  | "careers"
  | "appSettings"
  | "reviews"
  | "newsletter"
  | "emailCampaigns"
  | "topBarSettings";

const getAdminTabs = () => ({
  alwaysVisible: [
    { key: "users" as AdminTab, label: "Users" },
    { key: "activityLog" as AdminTab, label: "Activity Log" },
    { key: "appSettings" as AdminTab, label: "App Settings" },
  ],
  dropdown: [
    { key: "repairs" as AdminTab, label: "Repairs", group: "Operations" },
    { key: "products" as AdminTab, label: "Products", group: "Operations" },
    { key: "reviews" as AdminTab, label: "Reviews", group: "Moderation" },
    { key: "newsletter" as AdminTab, label: "Newsletter", group: "Moderation" },
    { key: "emailCampaigns" as AdminTab, label: "Email Campaigns", group: "Moderation" },
    { key: "topBarSettings" as AdminTab, label: "Top Bar", group: "Global Content" },
    { key: "heroSlides" as AdminTab, label: "Hero Slides", group: "Global Content" },
    { key: "blog" as AdminTab, label: "Blog Posts", group: "Site Content" },
    { key: "blogComments" as AdminTab, label: "Blog Comments", group: "Site Content" },
    { key: "faqs" as AdminTab, label: "FAQ Items", group: "Site Content" },
    { key: "aboutUs" as AdminTab, label: "About Us Page", group: "Page Management" },
    { key: "faqPageContent" as AdminTab, label: "FAQ Page", group: "Page Management" },
    { key: "services" as AdminTab, label: "Services Page", group: "Page Management" },
    { key: "whyChooseUs" as AdminTab, label: "Why Choose Us Page", group: "Page Management" },
    { key: "contact" as AdminTab, label: "Contact Page", group: "Page Management" },
    { key: "privacyPolicy" as AdminTab, label: "Privacy Policy", group: "Legal & Static Pages" },
    { key: "termsOfUse" as AdminTab, label: "Terms of Use", group: "Legal & Static Pages" },
    { key: "warrantyInfo" as AdminTab, label: "Warranty Info", group: "Legal & Static Pages" },
    { key: "careers" as AdminTab, label: "Careers Page", group: "Legal & Static Pages" },
  ],
});

const tabIcons: Record<AdminTab, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  users: UserGroupIcon,
  activityLog: ClockIcon,
  appSettings: AdjustmentsHorizontalIcon,
  repairs: WrenchScrewdriverIcon,
  products: CubeIcon,
  reviews: ChatBubbleLeftRightIcon,
  newsletter: MegaphoneIcon,
  emailCampaigns: PaperAirplaneIcon,
  topBarSettings: Bars3CenterLeftIcon,
  heroSlides: RectangleGroupIcon,
  blog: PencilSquareIcon,
  blogComments: ChatBubbleOvalLeftEllipsisIcon,
  faqs: QuestionMarkCircleIcon,
  aboutUs: SparklesIcon,
  faqPageContent: BookOpenIcon,
  services: WrenchIcon,
  whyChooseUs: HeartIcon,
  contact: PhoneIcon,
  privacyPolicy: ShieldExclamationIcon,
  termsOfUse: DocumentTextIcon,
  warrantyInfo: CheckBadgeIcon,
  careers: BriefcaseIcon,
};

const tabDescriptions: Partial<Record<AdminTab, string>> = {
  users: "Manage accounts and roles",
  activityLog: "Audit trail & recent events",
  appSettings: "Global preferences and banners",
  repairs: "Service tickets and updates",
  products: "Catalogue inventory",
  reviews: "Moderate customer feedback",
  newsletter: "Subscribers and delivery",
  emailCampaigns: "Outbound messaging",
  topBarSettings: "Global header controls",
  heroSlides: "Homepage carousel",
  blog: "Publish and edit posts",
  blogComments: "Community replies",
  faqs: "Reusable answers",
  aboutUs: "Brand storytelling",
  faqPageContent: "FAQ page layout",
  services: "Service descriptions",
  whyChooseUs: "Value propositions",
  contact: "Contact details",
  privacyPolicy: "Policies and disclosures",
  termsOfUse: "Terms & conditions",
  warrantyInfo: "Coverage details",
  careers: "Hiring information",
};

const AdminLayout: React.FC = () => {
  const { isAdmin, currentUser } = useAuth();
  const {
    isLoading: isAppContextLoading,
    allUsers,
    repairRequests,
    products,
    newsletterSubscriptions,
  } = useAdmin();
  const [activeTab, setActiveTab] = useState<AdminTab>("users");
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const [isMobileFocus, setIsMobileFocus] = useState(false);

  const adminTabsConfig = getAdminTabs();
  const alwaysVisibleAdminTabs = adminTabsConfig.alwaysVisible;
  const dropdownAdminTabs = adminTabsConfig.dropdown;

  const validAdminTabs = useMemo(() => {
    const allTabs = [...alwaysVisibleAdminTabs, ...dropdownAdminTabs].map((tab) => tab.key);
    return new Set<AdminTab>(allTabs);
  }, [alwaysVisibleAdminTabs, dropdownAdminTabs]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get("tab") as AdminTab | null;
    const inferredTab: AdminTab = location.pathname.startsWith("/admin/repairs") ? "repairs" : "users";
    const nextTab = tabParam && validAdminTabs.has(tabParam) ? tabParam : inferredTab;

    if (nextTab !== activeTab) {
      setActiveTab(nextTab);
    }

    if (!tabParam || !validAdminTabs.has(tabParam)) {
      params.set("tab", nextTab);
      navigate({ pathname: location.pathname, search: params.toString() }, { replace: true });
    }
  }, [location.pathname, location.search, validAdminTabs, activeTab, navigate]);


  if (!isAdmin && currentUser) {
    return <Navigate to="/" replace />;
  }
  if (!currentUser && !isAppContextLoading) {
    return <Navigate to="/login?redirect=/admin" replace />;
  }
  if (isAppContextLoading && !currentUser) {
    return <LoadingSpinner />;
  }

  const selectAdminTab = (tab: AdminTab) => {
    const params = new URLSearchParams(location.search);
    params.set("tab", tab);
    params.delete("modal");
    params.delete("id");
    navigate({ pathname: "/admin", search: params.toString() });
    setIsSidebarOpen(false);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      setIsMobileFocus(true);
    } else {
      setIsMobileFocus(false);
    }
  };

  const exitMobileFocus = () => {
    setIsMobileFocus(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case "users":
        return <AdminUsers />;
      case "activityLog":
        return <AdminActivityLog />;
      case "appSettings":
        return <AdminAppSettings />;
      case "repairs":
        return <AdminRepairs />;
      case "products":
        return <AdminProducts />;
      case "reviews":
        return <AdminReviews />;
      case "newsletter":
        return <AdminNewsletter />;
      case "emailCampaigns":
        return <AdminEmails />;
      case "topBarSettings":
        return <AdminTopBarSettings />;
      case "heroSlides":
        return <AdminHeroSlides />;
      case "blog":
        return <AdminBlogPosts />;
      case "blogComments":
        return <AdminBlogComments />;
      case "faqs":
        return <AdminFAQs />;
      case "aboutUs":
        return <AdminPageContentAbout />;
      case "faqPageContent":
        return <AdminPageContentFAQ />;
      case "services":
        return <AdminPageContentServices />;
      case "whyChooseUs":
        return <AdminPageContentWhyChooseUs />;
      case "contact":
        return <AdminPageContentContact />;
      case "privacyPolicy":
        return <AdminPageContentPrivacy />;
      case "termsOfUse":
        return <AdminPageContentTerms />;
      case "warrantyInfo":
        return <AdminPageContentWarranty />;
      case "careers":
        return <AdminPageContentCareers />;
      default:
        return <AdminUsers />;
    }
  };

  const groupedDropdownTabs = useMemo(
    () =>
      dropdownAdminTabs.reduce((acc, tab) => {
        (acc[tab.group] = acc[tab.group] || []).push(tab);
        return acc;
      }, {} as Record<string, { key: AdminTab; label: string }[]>),
    [dropdownAdminTabs]
  );

  const activeTabLabel = useMemo(
    () =>
      [...alwaysVisibleAdminTabs, ...dropdownAdminTabs].find((t) => t.key === activeTab)?.label ||
      "Select a section",
    [activeTab, alwaysVisibleAdminTabs, dropdownAdminTabs]
  );

  const statCards = useMemo(
    () => [
      {
        key: "users",
        label: "Total Users",
        value: allUsers.length,
        icon: UserGroupIcon,
        accent: "from-indigo-500/70 to-indigo-600/80",
        helper: "Registered accounts",
      },
      {
        key: "repairs",
        label: "Repair Tickets",
        value: repairRequests.length,
        icon: WrenchScrewdriverIcon,
        accent: "from-orange-500/70 to-amber-500/80",
        helper: "Service requests tracked",
      },
      {
        key: "products",
        label: "Product Catalog",
        value: products.length,
        icon: ShoppingBagIcon,
        accent: "from-emerald-500/70 to-teal-600/80",
        helper: "Items ready for sale",
      },
      {
        key: "newsletter",
        label: "Newsletter Reach",
        value: newsletterSubscriptions.length,
        icon: MegaphoneIcon,
        accent: "from-sky-500/70 to-cyan-500/80",
        helper: "Engaged subscribers",
      },
    ],
    [allUsers.length, newsletterSubscriptions.length, products.length, repairRequests.length]
  );

  const renderTabButton = (tab: { key: AdminTab; label: string }) => {
    const Icon = tabIcons[tab.key];
    const isActive = activeTab === tab.key;
    const description = tabDescriptions[tab.key];

    return (
      <button
        key={tab.key}
        onClick={() => selectAdminTab(tab.key)}
        className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          isActive
            ? "bg-blue-100 text-blue-900 shadow-sm"
            : "text-slate-700 hover:bg-blue-50"
        }`}
        aria-pressed={isActive}
      >
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-md border transition ${
            isActive ? "border-blue-200 bg-white text-blue-700" : "border-slate-200 bg-white text-slate-600 group-hover:border-blue-200"
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-semibold leading-tight">{tab.label}</span>
          {description && (
            <span className={`text-xs leading-tight ${isActive ? "text-blue-800" : "text-slate-500"}`}>{description}</span>
          )}
        </span>
      </button>
    );
  };

  const mobileQuickActions: { key: AdminTab; label: string }[] = [
    { key: "users", label: "Members" },
    { key: "repairs", label: "Repairs" },
    { key: "products", label: "Products" },
    { key: "blog", label: "Posts" },
    { key: "newsletter", label: "Audience" },
  ];


  return (
    <div className="relative min-h-screen bg-slate-50 lg:flex lg:h-[calc(100vh-6rem)] lg:overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-16 top-10 h-64 w-64 rounded-full bg-indigo-100 blur-3xl" />
        <div className="absolute right-0 top-20 h-72 w-72 rounded-full bg-blue-100 blur-3xl" />
        <div className="absolute bottom-10 left-10 h-52 w-52 rounded-full bg-cyan-100 blur-3xl" />
      </div>

      <aside
        className={`fixed left-0 top-[var(--navbar-height,112px)] bottom-0 z-30 w-80 transform border-r border-slate-200 bg-white/95 backdrop-blur transition-transform duration-200 lg:static lg:top-auto lg:bottom-auto lg:h-full lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Admin navigation"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <RectangleGroupIcon className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Admin</p>
              <p className="text-lg font-semibold text-slate-900">Control Center</p>
            </div>
          </div>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close admin menu"
          >
            <XMarkIcon className="h-6 w-6" aria-hidden />
          </button>
        </div>

        <div className="h-[calc(100%-72px)] overflow-y-auto px-4 pb-6 pt-4 lg:h-full">
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Quick Access</p>
                <p className="text-sm text-slate-600">Core admin controls</p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Admin</span>
            </div>
            <div className="space-y-2">{alwaysVisibleAdminTabs.map((tab) => renderTabButton(tab))}</div>
          </div>

          <div className="mt-6 space-y-5">
            {Object.entries(groupedDropdownTabs).map(([groupName, tabs]) => (
              <div key={groupName} className="space-y-2">
                <p className="px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{groupName}</p>
                <div className="space-y-2">{tabs.map((tab) => renderTabButton(tab))}</div>
              </div>
            ))}
          </div>
        </div>
      </aside>








      {isSidebarOpen && (
        <div
          className="fixed inset-x-0 top-[var(--navbar-height,112px)] bottom-0 z-20 bg-slate-900/30 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden
        />
      )}

      {isMobileFocus && (
        <div className="lg:hidden fixed inset-x-0 top-[var(--navbar-height,112px)] bottom-0 z-40 overflow-y-auto bg-slate-50 pt-2">
          <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 pb-2 pt-2 shadow-sm">
            <button
              onClick={exitMobileFocus}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm"
            >
              <XMarkIcon className="h-4 w-4" aria-hidden />
              <span>Back</span>
            </button>
            <button
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800 shadow-sm"
            >
             <Bars3CenterLeftIcon className="h-4 w-4" aria-hidden />
              <span>Menu</span>
            </button>
            <span className="ml-auto text-xs font-semibold uppercase tracking-wide text-slate-500">{activeTabLabel}</span>
          </div>
          <div className="px-4 pb-12 pt-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
              {isAppContextLoading && !["users", "activityLog", "appSettings"].includes(activeTab) && <LoadingSpinner />}
              <ErrorBoundary resetKey={activeTab} title="This admin section could not be displayed."><Suspense fallback={<AdminTabLoadingFallback />}>{renderActiveTabContent()}</Suspense></ErrorBoundary>
            </div>
          </div>
        </div>
      )}


      <div className="relative z-10 flex-1 px-3 pb-8 pt-3 sm:px-6 lg:h-full lg:overflow-y-auto lg:pl-0 lg:pr-8">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="sticky top-0 z-20 -mx-3 mb-2 bg-slate-50/80 px-3 py-2 backdrop-blur lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <button
                className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open admin menu"
              >
                <Bars3CenterLeftIcon className="h-5 w-5" aria-hidden />
                <div className="flex flex-col text-left">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Menu</span>
                  <span className="leading-tight">{activeTabLabel}</span>
                </div>
              </button>
              {currentUser && (
                <div className="flex items-center gap-2">
                  <NotificationBell className="rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:text-blue-700" />
                  <div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 shadow-sm">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-[11px] uppercase">
                      {currentUser.email.charAt(0).toUpperCase()}
                    </span>
                    <span className="capitalize">{currentUser.role}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {mobileQuickActions.map((action) => {
                const isActive = activeTab === action.key;
                return (
                  <button
                    key={action.key}
                    onClick={() => selectAdminTab(action.key)}
                    className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "border-blue-200 bg-blue-50 text-blue-800 shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:text-blue-800"
                    }`}
                    aria-pressed={isActive}
                  >
                    {React.createElement(tabIcons[action.key], { className: "h-4 w-4" })}
                    <span>{action.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/30 bg-gradient-to-r from-indigo-700 via-blue-600 to-cyan-500 p-4 shadow-2xl sm:p-6">
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4), transparent 35%), radial-gradient(circle at 80% 0%, rgba(255,255,255,0.25), transparent 30%)" }} />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 shadow-lg backdrop-blur">
                  <ShieldCheckIcon className="h-6 w-6 text-white" aria-hidden />
                </span>
                <div className="space-y-1">
                  <div className="lg:hidden space-y-0.5">
                    <p className="text-sm font-semibold text-white">Admin Control Center</p>
                    <p className="text-[13px] text-white/85">Signed in as admin only.</p>
                  </div>
                  <div className="hidden lg:block space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">Admin Control Center</p>
                    <h1 className="text-2xl font-bold text-white sm:text-3xl">Admin Dashboard</h1>
                    <p className="text-sm text-white/85">Oversee your platform quickly with focused controls.</p>
                  </div>
                </div>
              </div>

              {currentUser && (
                <div className="hidden items-center gap-3 sm:flex">
                  <NotificationBell className="rounded-2xl border border-white/25 bg-white/10 p-3 text-white shadow-lg backdrop-blur hover:bg-white/20 hover:text-white" iconClassName="h-5 w-5 text-white" />
                  <div className="flex min-w-[260px] flex-col gap-1 rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-white shadow-lg backdrop-blur">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wide text-white/80">
                      <span>Signed in</span>
                      <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">{currentUser.role}</span>
                    </div>
                    <p className="break-all text-sm font-semibold">{currentUser.email}</p>
                    <p className="text-xs text-white/80">You have elevated access to internal tools.</p>
                  </div>
                </div>
              )}
            </div>
          </div>


          {!isMobileFocus && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.key}
                      className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl sm:p-4"
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${card.accent} opacity-0 blur-3xl transition group-hover:opacity-20`} />
                      <div className="relative flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-inner shadow-slate-200/60">
                          <Icon className="h-5 w-5" aria-hidden />
                        </span>
                        <div className="flex flex-col">
                          <p className="text-sm text-slate-500">{card.label}</p>
                          <p className="text-2xl font-semibold text-slate-900">{card.value}</p>
                          <p className="text-xs text-slate-400">{card.helper}</p>
                        </div>
                      </div>
                     </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-2xl sm:p-5">
            {isAppContextLoading && !["users", "activityLog", "appSettings"].includes(activeTab) && <LoadingSpinner />}
            <ErrorBoundary resetKey={activeTab} title="This admin section could not be displayed."><Suspense fallback={<AdminTabLoadingFallback />}>{renderActiveTabContent()}</Suspense></ErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
