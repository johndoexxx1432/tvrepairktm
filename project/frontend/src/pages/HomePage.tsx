import React from "react";

import {
  CheckCircleIcon,
  DocumentTextIcon,
  WrenchScrewdriverIcon,
  SparklesIcon,
  EnvelopeIcon,
  BriefcaseIcon,
  MagnifyingGlassIcon,
  BookOpenIcon,
  StarIcon,
  QuestionMarkCircleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import LoadingSpinner from "../components/LoadingSpinner";
import TestimonialsSection from "../components/TestimonialsSection";
import StorySlider from "../components/StorySlider";
import { PostStatus } from "../types";
import { HISTORICAL_REPAIR_COUNT } from "../constants";

const StatCard: React.FC<{ icon: JSX.Element; value: number; label: string }> = ({ icon, value, label }) => (
  <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center space-x-3 transition-transform duration-300 hover:scale-105">
    <div className="bg-indigo-100 text-indigo-600 p-2 rounded-full">
      {icon}
    </div>
    <div>
      <p className="text-lg sm:text-xl font-bold text-gray-800">{value.toLocaleString()}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  </div>
);

type FeedItem = {
  type: "work" | "blog" | "tip" | "news";
  id: string;
  title: string;
  date: string;
  imageUrl?: string;
  excerpt?: string;
  linkTo: string;
};

const getStatusColor = (status: string): string => {
  switch (status) {
    case "SUBMITTED":
      return "text-blue-500";
    case "REPAIRING":
      return "text-purple-500";
    case "READY":
      return "text-green-500";
    case "DELIVERED":
      return "text-teal-500";
    default:
      return "text-gray-500";
  }
};

const HomePage: React.FC = () => {
  const { blogPosts, repairRequests, isLoading } = useData();

  const completedRepairs =
    HISTORICAL_REPAIR_COUNT +
    repairRequests.filter((r) => ["READY", "DELIVERED"].includes(r.status)).length;
  const totalRequests = HISTORICAL_REPAIR_COUNT + repairRequests.length;
  const activeRepairs = repairRequests.filter((r) =>
    ["RECEIVED", "DIAGNOSING", "WAITING_PARTS", "REPAIRING"].includes(r.status)
  ).length;
  const latestBlogPosts = blogPosts
    .filter((p) => p.status === PostStatus.Published)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const latestRepairs = [...repairRequests]
    .sort((a, b) => new Date(b.lastUpdateDate).getTime() - new Date(a.lastUpdateDate).getTime())
    .slice(0, 3);

  if (isLoading) {
    return <div className="min-h-screen flex justify-center items-center"><LoadingSpinner /></div>;
  }

  const publishedPosts = blogPosts.filter((post) => post.status === PostStatus.Published);
  const completedWorks = repairRequests.filter((request) => ["READY", "DELIVERED"].includes(request.status));
  const publicCompletedWorks = completedWorks.filter((request) => request.isPublic === true);
  const feedWorksSource = publicCompletedWorks.length > 0 ? publicCompletedWorks : completedWorks;

  const blogFeedItems: FeedItem[] = publishedPosts.map((post) => {
    const normalizedCategory = post.category?.trim().toLowerCase();
    const itemType: FeedItem["type"] = normalizedCategory === "tv care tip"
      ? "tip"
      : normalizedCategory === "news"
        ? "news"
        : "blog";

    return {
      type: itemType,
      id: post.id,
      title: post.title,
      date: post.createdAt,
      imageUrl: post.imageUrls?.[0],
      excerpt: post.snippet,
      linkTo: `/blog/${post.id}`,
    };
  });

  const workFeedItems: FeedItem[] = feedWorksSource
    .sort((a, b) => {
      const publicBoost = Number(b.isPublic === true) - Number(a.isPublic === true);
      if (publicBoost !== 0) return publicBoost;
      const imageBoost = Number((b.issueImageUrls?.length ?? 0) > 0) - Number((a.issueImageUrls?.length ?? 0) > 0);
      if (imageBoost !== 0) return imageBoost;
      return new Date(b.lastUpdateDate).getTime() - new Date(a.lastUpdateDate).getTime();
    })
    .map((request) => ({
      type: "work" as const,
      id: request.id,
      title: `${request.brand} ${request.tvType} Repair`,
      date: request.lastUpdateDate,
      imageUrl: request.issueImageUrls?.[0],
      excerpt: request.issueDescription || "Completed repair work by our technicians.",
      linkTo: `/track/${request.id}`,
    }));

  const feedItems = [...blogFeedItems, ...workFeedItems]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const platformLinks = [
    { to: "/repair", title: "Request Repair", icon: <WrenchScrewdriverIcon className="h-5 w-5" /> },
    { to: "/track", title: "Track Repair", icon: <MagnifyingGlassIcon className="h-5 w-5" /> },
    { to: "/records", title: "Repair Records", icon: <DocumentTextIcon className="h-5 w-5" /> },
    { to: "/works", title: "Our Works", icon: <WrenchScrewdriverIcon className="h-5 w-5" /> },
    { to: "/services", title: "Our Services", icon: <StarIcon className="h-5 w-5" /> },
    { to: "/blog", title: "Read Blog", icon: <BookOpenIcon className="h-5 w-5" /> },
    { to: "/leave-review", title: "Leave a Review", icon: <StarIcon className="h-5 w-5" /> },
    { to: "/faq", title: "Ask FAQ", icon: <QuestionMarkCircleIcon className="h-5 w-5" /> },
    { to: "/about", title: "About Us", icon: <InformationCircleIcon className="h-5 w-5" /> },
    { to: "/why-choose-us", title: "Why Us", icon: <CheckCircleIcon className="h-5 w-5" /> },
    { to: "/contact", title: "Contact Us", icon: <EnvelopeIcon className="h-5 w-5" /> },
    { to: "/careers", title: "Careers", icon: <BriefcaseIcon className="h-5 w-5" /> },
  ];

  const feedTypeLabel: Record<FeedItem["type"], string> = {
    work: "Our Work",
    blog: "Blog",
    tip: "TV Care Tip",
    news: "News",
  };

  return (
    <div className="bg-gray-100 text-gray-800 w-full mx-auto overflow-x-hidden">
      <section className="relative left-1/2 right-1/2 w-screen -ml-[50vw] -mr-[50vw] bg-white overflow-x-hidden mb-2">
        <div className="max-h-[70vh] md:max-h-[75vh] overflow-y-auto overflow-x-hidden scrollbar-hide">
          <StorySlider fullBleed />
          <div className="h-px bg-gray-200 w-full" />

        <div className="bg-gray-100 px-3 py-3 sm:px-4 space-y-3">
            {feedItems.length > 0 ? (
              feedItems.map((item) => (
                <article key={`${item.type}-${item.id}`} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-4 pt-3 pb-2">
                    <p className="text-[11px] uppercase tracking-wide font-semibold text-gray-500">
                      {feedTypeLabel[item.type]} • {new Date(item.date).toLocaleDateString()}
                    </p>
                    <h3 className="text-base font-semibold text-gray-900 mt-1">{item.title}</h3>
                  </div>
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title} className="w-full h-44 object-cover" />
                  )}
                  <div className="px-4 py-3">
                    {item.excerpt && <p className="text-sm text-gray-600 line-clamp-2">{item.excerpt}</p>}
                    <Link to={item.linkTo} className="inline-block mt-2 text-sm font-semibold text-blue-600 hover:underline">
                      {item.type === "work" ? "View Work" : "Read"} &rarr;
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="bg-white rounded-lg border border-gray-100 text-sm text-gray-500 p-4 text-center">
                No feed content available yet.
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="h-px bg-gray-200" />

      <div className="space-y-10 sm:space-y-12 mt-2">
      {/* About Us Summary Section (Dedication Section) */}
      <section className="py-10 sm:py-12 bg-gray-50 px-4 sm:px-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="container mx-auto text-center max-w-3xl">
          <h2
            className="mx-auto max-w-[22ch] text-3xl sm:text-4xl font-bold leading-[1.15] tracking-tight text-gray-900 mb-4 sm:mb-5"
            style={{ textWrap: "balance" }}
          >
            Your Trusted Local TV Repair Experts
          </h2>
          <p className="mx-auto max-w-[68ch] text-sm sm:text-base leading-relaxed text-gray-600 mb-6">
            With over 10+ years of dedicated experience, TV Repair Kathmandu is your go-to source for professional repairs on all major TV types, including LED, OLED, and Plasma. We pride ourselves on honest, reliable service for the Kathmandu community.
          </p>
          <Link to="/about" className="text-blue-600 font-semibold hover:underline text-sm sm:text-base">
            Learn More About Us &rarr;
          </Link>
        </div>
      </section>
      {/* Our Progress to Date Section */}
      <section className="py-10 bg-indigo-50 px-4 rounded-2xl shadow-sm border border-indigo-100">
        <div className="container mx-auto">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">
              Our Progress to Date
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-2 max-w-2xl mx-auto">
              We believe in transparency. Here's a live look at our work and contributions.
            </p>
          </div>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <StatCard icon={<CheckCircleIcon className="h-5 w-5" />} value={completedRepairs} label="Completed Repairs" />
            <StatCard icon={<DocumentTextIcon className="h-5 w-5" />} value={totalRequests} label="Total Requests" />
            <StatCard icon={<WrenchScrewdriverIcon className="h-5 w-5" />} value={activeRepairs} label="Currently Servicing" />
            <StatCard icon={<SparklesIcon className="h-5 w-5" />} value={latestBlogPosts.length} label="Published Articles" />
          </div>
          {/* Recent Activity */}
          <div className="text-center mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Recent Activity
            </h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {/* Latest Repair Updates */}
            <div>
              <h4 className="text-base font-semibold mb-3 text-gray-700">
                Latest Repair Updates
              </h4>
              <div className="space-y-3">
                {latestRepairs.length > 0 ? latestRepairs.map(req => (
                  <Link to={`/track/${req.id}`} key={req.id} className="block bg-white p-3 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-sm text-gray-800">
                          {req.brand} {req.tvType}
                        </p>
                        <p className="text-xs text-gray-500">Updated: {new Date(req.lastUpdateDate).toLocaleDateString()}</p>
                      </div>
                      <p className={`text-sm font-bold ${getStatusColor(req.status)}`}>
                        {req.status.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                      Issue: {req.issueDescription}
                    </p>
                  </Link>
                )) : (
                  <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 text-center text-gray-500 text-sm">
                    No recent repair updates.
                  </div>
                )}
              </div>
            </div>
            {/* Latest from Blog */}
            <div>
              <h4 className="text-base font-semibold mb-3 text-gray-700">
                Latest from Our Blog
              </h4>
              {latestBlogPosts.length > 0 ? (
                <Link to={`/blog/${latestBlogPosts[0].id}`} className="block bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-lg transition-shadow">
                  {latestBlogPosts[0].imageUrls?.[0] ? (
                    <img src={latestBlogPosts[0].imageUrls[0]} alt={latestBlogPosts[0].title} className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"/>
                  ) : (
                    <div className="w-full h-32 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center text-sm font-medium text-slate-500">
                      No image available
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-xs text-blue-600 font-semibold">{latestBlogPosts[0].category}</p>
                    <h5 className="font-bold text-base text-gray-800 mt-1">
                      {latestBlogPosts[0].title}
                    </h5>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {latestBlogPosts[0].snippet}
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 text-center text-gray-500 text-sm">
                  No blog posts yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      {/* Testimonials Section */}
      <div className="w-full">
        <TestimonialsSection compact={true} />
      </div>
      {/* Explore Our Platform Section */}
      <section className="py-10 bg-gray-50 px-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="container mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Explore Us!
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {platformLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="flex flex-col items-center bg-white p-3 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg transition-shadow"
              >
                <div className="text-blue-600 mb-2">{link.icon}</div>
                <span className="text-sm font-semibold text-gray-800">{link.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      {/* TV Care Tips Section */}
      <section className="py-10 bg-blue-50 px-4 rounded-2xl shadow-sm border border-blue-100">
        <div className="container mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Quick TV Care Tips
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 max-w-4xl mx-auto text-left">
            <div className="bg-white p-3 rounded-xl shadow-md">
              <h3 className="font-semibold text-base mb-2">
                Prevent Screen Burn-In
              </h3>
              <p className="text-xs text-gray-600">
                Avoid leaving static images (like channel logos or game HUDs) on your OLED screen for extended periods. Use screen savers or pixel-shifting features if available.
              </p>
            </div>
            <div className="bg-white p-3 rounded-xl shadow-md">
              <h3 className="font-semibold text-base mb-2">
                Proper Cleaning
              </h3>
              <p className="text-xs text-gray-600">
                Always use a soft, dry microfiber cloth to wipe your TV screen. For stubborn smudges, lightly dampen the cloth with distilled water. Never spray liquid directly on the screen.
              </p>
            </div>
          </div>
          <Link to="/tips" className="inline-block mt-6 text-blue-600 font-semibold hover:underline text-sm sm:text-base">
            See More TV Care Tips &rarr;
          </Link>
        </div>
      </section>
      {/* Call to Action Section */}
      <section className="py-10 bg-gray-50 text-gray-800 px-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="container mx-auto text-center max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mb-6">
            Don't let a broken TV ruin your day. Contact us now for a fast, reliable repair.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link to="/contact" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg text-sm sm:text-base shadow-md transition duration-300 transform hover:scale-105 w-full sm:w-auto">
              Contact Us
            </Link>
            <Link to="/repair" className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white font-semibold py-2 px-6 rounded-lg text-sm sm:text-base shadow-md transition duration-300 transform hover:scale-105 w-full sm:w-auto">
              Request a Repair
            </Link>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
};

export default HomePage;
