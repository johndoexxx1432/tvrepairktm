import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode
} from "react";

import * as api from "../services/apiService";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import { useContent } from "./ContentContext";
import { useData } from "./DataContext";
import {
  AboutUsPageContent,
  ServicesPageContent,
  WhyChooseUsPageContent,
  ContactPageContent,
  FAQPageContent,
  User,
  ActivityLogEntry,
  BlogComment,
  AppNotification,
  Product,
  SimplePolicyContent,
  CareersPageInfo,
  WorksPageContent,
  JobOpening,
  Review,
  RepairRequest,
  NewsletterSubscription,
  EmailCampaign,
  HeroSlide,
  FAQItem,
  BlogPost
} from "../types";

interface AdminContextType {
  allUsers: User[];
  activityLogs: ActivityLogEntry[];
  allBlogCommentsForAdmin: BlogComment[];
  newsletterSubscriptions: NewsletterSubscription[];
  emailCampaigns: EmailCampaign[];
  heroSlides: HeroSlide[];
  blogPosts: BlogPost[];
  faqItems: FAQItem[];
  reviews: Review[];
  repairRequests: RepairRequest[];
  products: Product[];
  jobOpenings: JobOpening[];
  aboutUsContent: AboutUsPageContent | null;
  servicesContent: ServicesPageContent | null;
  whyChooseUsContent: WhyChooseUsPageContent | null;
  contactContent: ContactPageContent | null;
  faqPageContent: FAQPageContent | null;
  privacyPolicyContent: SimplePolicyContent | null;
  termsOfUseContent: SimplePolicyContent | null;
  warrantyInfoContent: SimplePolicyContent | null;
  careersPageInfo: CareersPageInfo | null;
  worksPageContent: WorksPageContent | null; 
  isLoading: boolean;

  refetchAdminData: () => Promise<void>;
  refetchContent: () => Promise<void>;

  updateAboutUsContentAsAdmin: (content: AboutUsPageContent) => Promise<boolean>;
  updateServicesContentAsAdmin: (content: ServicesPageContent) => Promise<boolean>;
  updateWhyChooseUsContentAsAdmin: (content: WhyChooseUsPageContent) => Promise<boolean>;
  updateContactContentAsAdmin: (content: ContactPageContent) => Promise<boolean>;
  updateFAQPageContentAsAdmin: (content: FAQPageContent) => Promise<boolean>;
  updatePrivacyPolicyContentAsAdmin: (content: SimplePolicyContent) => Promise<boolean>;
  updateTermsOfUseContentAsAdmin: (content: SimplePolicyContent) => Promise<boolean>;
  updateWarrantyInfoContentAsAdmin: (content: SimplePolicyContent) => Promise<boolean>;
  updateCareersPageInfoAsAdmin: (content: CareersPageInfo) => Promise<boolean>;
  updateWorksPageContentAsAdmin: (content: WorksPageContent) => Promise<boolean>;

  addHeroSlideAsAdmin: (slideData: Omit<HeroSlide, "id">) => Promise<boolean>;
  updateHeroSlideAsAdmin: (id: string, slideData: Omit<HeroSlide, "id">) => Promise<boolean>;
  deleteHeroSlideAsAdmin: (id: string) => Promise<boolean>;

  addBlogPostAsAdmin: (postData: Omit<BlogPost, "id" | "createdAt" | "updatedAt">) => Promise<boolean>;
  updateBlogPostAsAdmin: (id: string, postData: Omit<BlogPost, "id" | "createdAt" | "updatedAt">) => Promise<boolean>;
  deleteBlogPostAsAdmin: (id: string) => Promise<boolean>;

  addFAQItemAsAdmin: (faqData: Omit<FAQItem, "id">) => Promise<boolean>;
  updateFAQItemAsAdmin: (id: string, faqData: Omit<FAQItem, "id">) => Promise<boolean>;
  deleteFAQItemAsAdmin: (id: string) => Promise<boolean>;

  addJobOpeningAsAdmin: (jobData: Omit<JobOpening, "id" | "postedDate">) => Promise<boolean>;
  updateJobOpeningAsAdmin: (id: string, jobData: Omit<JobOpening, "id" | "postedDate">) => Promise<boolean>;
  deleteJobOpeningAsAdmin: (id: string) => Promise<boolean>;

  addProductAsAdmin: (productData: Omit<Product, "id" | "createdAt" | "updatedAt">) => Promise<boolean>;
  updateProductAsAdmin: (id: string, productData: Omit<Product, "id" | "createdAt" | "updatedAt">) => Promise<boolean>;
  deleteProductAsAdmin: (id: string) => Promise<boolean>;

  deleteReviewAsAdmin: (id: string) => Promise<boolean>;

  loadAllCommentsForAdmin: () => Promise<void>;
  replyToBlogCommentAsAdmin: (id: string, reply: string) => Promise<boolean>;
  deleteBlogCommentAsAdmin: (id: string) => Promise<boolean>;

  adminCreateUserInContext: (userData: any) => Promise<boolean>;
  adminUpdateUserInContext: (id: string, userData: any) => Promise<boolean>;
  adminDeleteUserInContext: (id: string) => Promise<boolean>;

  adminAddRepairRequestInContext: (requestData: any) => Promise<boolean>;
  adminUpdateRepairRequestInContext: (id: string, requestData: any) => Promise<boolean>;
  adminDeleteRepairRequestInContext: (id: string) => Promise<boolean>;
  toggleRepairVisibility: (recordId: string, isPublic: boolean) => Promise<boolean>;

  adminDeleteNewsletterSubscriptionInContext: (id: string) => Promise<boolean>;
  adminSendNewsletterEmailInContext: (subject: string, body: string) => Promise<boolean>;
  adminDeleteEmailCampaignInContext: (id: string) => Promise<boolean>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const useAdmin = (): AdminContextType => {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin must be used within an AdminProvider");
  return context;
};

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useToast();
  const { isAdmin } = useAuth();
  const {
    aboutUsContent,
    servicesContent,
    whyChooseUsContent,
    contactContent,
    faqPageContent,
    privacyPolicyContent,
    termsOfUseContent,
    warrantyInfoContent,
    careersPageInfo,
    worksPageContent,
    refetchContent,
  } = useContent();
  const {
    heroSlides,
    blogPosts,
    faqItems,
    reviews,
    repairRequests,
    products,
    jobOpenings,
    refetchData,
  } = useData();
  const [isLoading, setIsLoading] = useState(true);

  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [allBlogCommentsForAdmin, setAllBlogCommentsForAdmin] = useState<BlogComment[]>([]);
  const [newsletterSubscriptions, setNewsletterSubscriptions] = useState<NewsletterSubscription[]>([]);
  const [emailCampaigns, setEmailCampaigns] = useState<EmailCampaign[]>([]);

  const refetchAdminData = useCallback(async () => {
    if (!isAdmin) {
      setAllUsers([]);
      setActivityLogs([]);
      setAllBlogCommentsForAdmin([]);
      setNewsletterSubscriptions([]);
      setEmailCampaigns([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const [usersData, activityData, newsletterData, campaignData] = await Promise.all([
        api.adminFetchAllUsers(),
        api.adminFetchActivityLog(),
        api.adminFetchNewsletterSubscriptions(),
        api.adminFetchEmailCampaigns(),
      ]);

      setAllUsers(usersData);
      setActivityLogs(activityData);
      setNewsletterSubscriptions(newsletterData);
      setEmailCampaigns(campaignData);
    } catch (error: any) {
      addToast(`Failed to load admin data: ${error.message}`, "error");
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, addToast]);

  useEffect(() => {
    refetchAdminData();
  }, [refetchAdminData, isAdmin]);

  const adminAction = async <T,>(action: Promise<T>, successMessage: string): Promise<boolean> => {
    try {
      await action;
      addToast(successMessage, "success");
      return true;
    } catch (error: any) {
      addToast(error.message || "An error occurred.", "error");
      return false;
    }
  };

  const loadAllCommentsForAdmin = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const comments = await api.adminFetchAllComments();
      setAllBlogCommentsForAdmin(comments);
    } catch (e: any) {
      addToast(`Failed to load admin comments: ${e.message}`, "error");
    }
  }, [addToast, isAdmin]);

  const updateContentAction = async (page: string, content: any) => {
    const success = await adminAction(api.updatePageContent(page, content), `Page '${page}' updated.`);
    if (success) await refetchContent();
    return success;
  };

  const value: AdminContextType = {
    allUsers,
    activityLogs,
    allBlogCommentsForAdmin,
    newsletterSubscriptions,
    emailCampaigns,
    heroSlides: heroSlides || [],
    blogPosts: blogPosts || [],
    faqItems: faqItems || [],
    reviews: reviews || [],
    repairRequests: repairRequests || [],
    products: products || [],
    jobOpenings: jobOpenings || [],
    aboutUsContent: aboutUsContent || null,
    servicesContent: servicesContent || null,
    whyChooseUsContent: whyChooseUsContent || null,
    contactContent: contactContent || null,
    faqPageContent: faqPageContent || null,
    privacyPolicyContent: privacyPolicyContent || null,
    termsOfUseContent: termsOfUseContent || null,
    warrantyInfoContent: warrantyInfoContent || null,
    careersPageInfo: careersPageInfo || null,
    worksPageContent: worksPageContent || null,
    isLoading,
    refetchAdminData,
    refetchContent,

    updateAboutUsContentAsAdmin: (c) => updateContentAction("about-us", c),
    updateServicesContentAsAdmin: (c) => updateContentAction("services", c),
    updateWhyChooseUsContentAsAdmin: (c) => updateContentAction("why-choose-us", c),
    updateContactContentAsAdmin: (c) => updateContentAction("contact", c),
    updateFAQPageContentAsAdmin: (c) => updateContentAction("faq", c),
    updatePrivacyPolicyContentAsAdmin: (c) => updateContentAction("privacy-policy", c),
    updateTermsOfUseContentAsAdmin: (c) => updateContentAction("terms-of-use", c),
    updateWarrantyInfoContentAsAdmin: (c) => updateContentAction("warranty-info", c),
    updateCareersPageInfoAsAdmin: (c) => updateContentAction("careers", c),
    updateWorksPageContentAsAdmin: (c) => updateContentAction("our-works", c),

    addHeroSlideAsAdmin: async (d) => {
      const success = await adminAction(api.adminCreateHeroSlide(d), "Hero slide added.");
      if (success) await refetchData();
      return success;
    },
    updateHeroSlideAsAdmin: async (id, d) => {
      const success = await adminAction(api.adminUpdateHeroSlide(id, d), "Hero slide updated.");
      if (success) await refetchData();
      return success;
    },
    deleteHeroSlideAsAdmin: async (id) => {
      const success = await adminAction(api.adminDeleteHeroSlide(id), "Hero slide deleted.");
      if (success) await refetchData();
      return success;
    },

    addBlogPostAsAdmin: async (d) => {
      const success = await adminAction(api.adminCreateBlogPost(d), "Blog post added.");
      if (success) await refetchData();
      return success;
    },
    updateBlogPostAsAdmin: async (id, d) => {
      const success = await adminAction(api.adminUpdateBlogPost(id, d), "Blog post updated.");
      if (success) await refetchData();
      return success;
    },
    deleteBlogPostAsAdmin: async (id) => {
      const success = await adminAction(api.adminDeleteBlogPost(id), "Blog post deleted.");
      if (success) await refetchData();
      return success;
    },

    addFAQItemAsAdmin: async (d) => {
      const success = await adminAction(api.adminCreateFaqItem(d), "FAQ item added.");
      if (success) await refetchData();
      return success;
    },
    updateFAQItemAsAdmin: async (id, d) => {
      const success = await adminAction(api.adminUpdateFaqItem(id, d), "FAQ item updated.");
      if (success) await refetchData();
      return success;
    },
    deleteFAQItemAsAdmin: async (id) => {
      const success = await adminAction(api.adminDeleteFaqItem(id), "FAQ item deleted.");
      if (success) await refetchData();
      return success;
    },

    addJobOpeningAsAdmin: async (d) => {
      const success = await adminAction(api.adminCreateJobOpening(d), "Job opening added.");
      if (success) await refetchData();
      return success;
    },
    updateJobOpeningAsAdmin: async (id, d) => {
      const success = await adminAction(api.adminUpdateJobOpening(id, d), "Job opening updated.");
      if (success) await refetchData();
      return success;
    },
    deleteJobOpeningAsAdmin: async (id) => {
      const success = await adminAction(api.adminDeleteJobOpening(id), "Job opening deleted.");
      if (success) await refetchData();
      return success;
    },

    addProductAsAdmin: async (d) => {
      const success = await adminAction(api.adminCreateProduct(d), "Product added.");
      if (success) await refetchData();
      return success;
    },
    updateProductAsAdmin: async (id, d) => {
      const success = await adminAction(api.adminUpdateProduct(id, d), "Product updated.");
      if (success) await refetchData();
      return success;
    },
    deleteProductAsAdmin: async (id) => {
      const success = await adminAction(api.adminDeleteProduct(id), "Product deleted.");
      if (success) await refetchData();
      return success;
    },

    deleteReviewAsAdmin: async (id) => {
      const success = await adminAction(api.adminDeleteReview(id), "Review deleted.");
      if (success) await refetchData();
      return success;
    },

    loadAllCommentsForAdmin,
    replyToBlogCommentAsAdmin: async (id, reply) => {
      const success = await adminAction(api.adminReplyToComment(id, reply), "Reply posted.");
      if (success) await loadAllCommentsForAdmin();
      return success;
    },
    deleteBlogCommentAsAdmin: async (id) => {
      const success = await adminAction(api.adminDeleteComment(id), "Comment deleted.");
      if (success) await loadAllCommentsForAdmin();
      return success;
    },

    adminCreateUserInContext: async (d) => {
      const success = await adminAction(api.adminCreateUser(d), "User created.");
      if (success) await refetchAdminData();
      return success;
    },
    adminUpdateUserInContext: async (id, d) => {
      const success = await adminAction(api.adminUpdateUser(id, d), "User updated.");
      if (success) await refetchAdminData();
      return success;
    },
    adminDeleteUserInContext: async (id) => {
      const success = await adminAction(api.adminDeleteUser(id), "User deleted.");
      if (success) await refetchAdminData();
      return success;
    },

    adminAddRepairRequestInContext: async (d) => {
      const success = await adminAction(api.adminCreateRepairRequest(d), "Repair request added.");
      if (success) await refetchData();
      return success;
    },
    adminUpdateRepairRequestInContext: async (id, d) => {
      const success = await adminAction(api.adminUpdateRepairRequest(id, d), "Repair request updated.");
      if (success) await refetchData();
      return success;
    },
    adminDeleteRepairRequestInContext: async (id) => {
      const success = await adminAction(api.adminDeleteRepairRequest(id), "Repair request deleted.");
      if (success) await refetchData();
      return success;
    },
    toggleRepairVisibility: async (recordId, isPublic) => {
      const success = await adminAction(api.adminUpdateRepairRequest(recordId, { isPublic }), "Visibility updated.");
      if (success) await refetchData();
      return success;
    },

    adminDeleteNewsletterSubscriptionInContext: async (id) => {
      const success = await adminAction(api.adminDeleteNewsletterSubscription(id), "Subscription deleted.");
      if (success) await refetchAdminData();
      return success;
    },

    adminSendNewsletterEmailInContext: async (subject, body) => {
      const success = await adminAction(api.adminSendNewsletterEmail(subject, body), "Email campaign sent!");
      if (success) await refetchAdminData();
      return success;
    },

    adminDeleteEmailCampaignInContext: async (id) => {
      const success = await adminAction(api.adminDeleteEmailCampaign(id), "Email campaign deleted.");
      if (success) await refetchAdminData();
      return success;
    },
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};
