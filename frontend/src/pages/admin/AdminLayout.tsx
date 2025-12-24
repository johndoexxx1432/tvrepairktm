import React, { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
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
  UserGroupIcon,
  WrenchIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/contexts/AdminContext";
import LoadingSpinner from "../../components/LoadingSpinner";

import AdminUsers from "./AdminUsers";
import AdminActivityLog from "./AdminActivityLog";
import AdminRepairs from "./AdminRepairs";
import AdminHeroSlides from "./AdminHeroSlides";
import AdminBlogPosts from "./AdminBlogPosts";
import AdminBlogComments from "./AdminBlogComments";
import AdminFAQs from "./AdminFAQs";
import AdminPageContentAbout from "./AdminPageContentAbout";
import AdminPageContentFAQ from "./AdminPageContentFAQ";
import AdminPageContentServices from "./AdminPageContentServices";
import AdminPageContentWhyChooseUs from "./AdminPageContentWhyChooseUs";
import AdminPageContentContact from "./AdminPageContentContact";
import AdminPageContentPrivacy from "./AdminPageContentPrivacy";
import AdminPageContentTerms from "./AdminPageContentTerms";
import AdminPageContentWarranty from "./AdminPageContentWarranty";
import AdminPageContentCareers from "./AdminPageContentCareers";
import AdminAppSettings from "./AdminAppSettings";
import AdminProducts from "./AdminProducts";
import AdminReviews from "./AdminReviews";
import AdminNewsletter from "./AdminNewsletter";
import AdminEmails from "./AdminEmails";
import AdminTopBarSettings from "./AdminTopBarSettings";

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
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);

  const adminTabsConfig = getAdminTabs();
  const alwaysVisibleAdminTabs = adminTabsConfig.alwaysVisible;
  const dropdownAdminTabs = adminTabsConfig.dropdown;

  if (!isAdmin && currentUser) {
    return <Navigate to="/" replace />;
  }
  if (!currentUser && !isAppContextLoading) {
    return <Navigate to="/login?redirect=/admin" replace />;
  }
  if (isAppContextLoading && !currentUser) {
    return <LoadingSpinner />;
  }

  const toggleAdminMenu = () => setIsAdminMenuOpen((prev) => !prev);
  const selectAdminTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setIsAdminMenuOpen(false);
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
        className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          isActive
            ? "border-blue-100 bg-blue-50/80 text-blue-900 shadow-sm"
            : "border-slate-100 bg-white text-slate-700 hover:border-blue-100 hover:bg-blue-50/60"
        }`}
        aria-pressed={isActive}
      >
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
            isActive ? "bg-blue-600 text-white shadow-inner" : "bg-slate-100 text-slate-600 group-hover:bg-white"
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

  return (
    <div className="relative min-h-screen bg-slate-50">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-16 top-10 h-64 w-64 rounded-full bg-indigo-100 blur-3xl" />
        <div className="absolute right-0 top-20 h-72 w-72 rounded-full bg-blue-100 blur-3xl" />
        <div className="absolute bottom-10 left-10 h-52 w-52 rounded-full bg-cyan-100 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-3 py-8 sm:px-6">
        <div className="flex flex-col gap-6">
          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-r from-indigo-700 via-blue-600 to-cyan-500 p-6 shadow-2xl sm:p-8">
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4), transparent 35%), radial-gradient(circle at 80% 0%, rgba(255,255,255,0.25), transparent 30%)" }} />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 shadow-lg backdrop-blur">
                  <ShieldCheckIcon className="h-7 w-7 text-white" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Admin Control Center</p>
                  <h1 className="text-3xl font-bold text-white sm:text-4xl">Admin Dashboard</h1>
                  <p className="mt-1 text-sm text-white/80 sm:text-base">
                    Oversee your platform, keep content polished, and manage operations with confidence.
                  </p>
                </div>
              </div>

              {currentUser && (
                <div className="flex flex-col gap-2 rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-white shadow-lg backdrop-blur sm:min-w-[260px]">
                  <div className="flex items-center justify-between text-xs uppercase tracking-wide text-white/70">
                    <span>Signed in</span>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">{currentUser.role}</span>
                  </div>
                  <p className="text-sm font-semibold break-all">{currentUser.email}</p>
                  <p className="text-xs text-white/80">You have elevated access to internal tools.</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.key}
                  className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl sm:p-5"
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

          <div className="grid gap-6 lg:grid-cols-[320px,1fr]">
            <aside className="space-y-4 lg:sticky lg:top-8">
              <div className="lg:hidden">
                <button
                  onClick={toggleAdminMenu}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left text-slate-800 shadow-md transition hover:border-blue-200 hover:shadow-lg"
                  aria-expanded={isAdminMenuOpen}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <RectangleGroupIcon className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="flex flex-col">
                      <span className="text-xs uppercase tracking-wide text-slate-500">Manage</span>
                      <span className="text-sm font-semibold text-slate-800">{activeTabLabel}</span>
                    </div>
                  </div>
                  <svg
                    className={`h-5 w-5 text-slate-500 transition-transform ${isAdminMenuOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isAdminMenuOpen && (
                  <div className="mt-2 max-h-[480px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
                    <div className="divide-y divide-slate-100">
                      <div className="p-2 space-y-1">
                        {alwaysVisibleAdminTabs.map((tab) => renderTabButton(tab))}
                      </div>
                      {Object.entries(groupedDropdownTabs).map(([groupName, tabs]) => (
                        <div key={groupName} className="p-2">
                          <p className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{groupName}</p>
                          <div className="space-y-1">{tabs.map((tab) => renderTabButton(tab))}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-lg lg:block">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">Navigation</p>
                    <p className="text-sm font-semibold text-slate-800">Quick access</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Admin only</span>
                </div>
                <div className="space-y-2">
                  <p className="px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Core</p>
                  <div className="space-y-2">{alwaysVisibleAdminTabs.map((tab) => renderTabButton(tab))}</div>
                  {Object.entries(groupedDropdownTabs).map(([groupName, tabs]) => (
                    <div key={groupName} className="space-y-2 pt-3">
                      <p className="px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{groupName}</p>
                      <div className="space-y-2">{tabs.map((tab) => renderTabButton(tab))}</div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-2xl sm:p-6">
              {isAppContextLoading && !["users", "activityLog", "appSettings"].includes(activeTab) && <LoadingSpinner />}
              {renderActiveTabContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
