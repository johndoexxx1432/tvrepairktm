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
  JobOpening,
  Review,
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
  isLoading: boolean;

  refetchAdminData: () => Promise<void>;

  updateAboutUsContentAsAdmin: (content: AboutUsPageContent) => Promise<boolean>;
  updateServicesContentAsAdmin: (content: ServicesPageContent) => Promise<boolean>;
  updateWhyChooseUsContentAsAdmin: (content: WhyChooseUsPageContent) => Promise<boolean>;
  updateContactContentAsAdmin: (content: ContactPageContent) => Promise<boolean>;
  updateFAQPageContentAsAdmin: (content: FAQPageContent) => Promise<boolean>;
  updatePrivacyPolicyContentAsAdmin: (content: SimplePolicyContent) => Promise<boolean>;
  updateTermsOfUseContentAsAdmin: (content: SimplePolicyContent) => Promise<boolean>;
  updateWarrantyInfoContentAsAdmin: (content: SimplePolicyContent) => Promise<boolean>;
  updateCareersPageInfoAsAdmin: (content: CareersPageInfo) => Promise<boolean>;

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

  const updateContentAction = (page: string, content: any) =>
    adminAction(api.updatePageContent(page, content), `Page '${page}' updated.`);

  const value: AdminContextType = {
    allUsers,
    activityLogs,
    allBlogCommentsForAdmin,
    newsletterSubscriptions,
    emailCampaigns,
    isLoading,
    refetchAdminData,

    updateAboutUsContentAsAdmin: (c) => updateContentAction("about-us", c),
    updateServicesContentAsAdmin: (c) => updateContentAction("services", c),
    updateWhyChooseUsContentAsAdmin: (c) => updateContentAction("why-choose-us", c),
    updateContactContentAsAdmin: (c) => updateContentAction("contact", c),
    updateFAQPageContentAsAdmin: (c) => updateContentAction("faq", c),
    updatePrivacyPolicyContentAsAdmin: (c) => updateContentAction("privacy-policy", c),
    updateTermsOfUseContentAsAdmin: (c) => updateContentAction("terms-of-use", c),
    updateWarrantyInfoContentAsAdmin: (c) => updateContentAction("warranty-info", c),
    updateCareersPageInfoAsAdmin: (c) => updateContentAction("careers", c),

    addHeroSlideAsAdmin: (d) => adminAction(api.adminCreateHeroSlide(d), "Hero slide added."),
    updateHeroSlideAsAdmin: (id, d) => adminAction(api.adminUpdateHeroSlide(id, d), "Hero slide updated."),
    deleteHeroSlideAsAdmin: (id) => adminAction(api.adminDeleteHeroSlide(id), "Hero slide deleted."),

    addBlogPostAsAdmin: (d) => adminAction(api.adminCreateBlogPost(d), "Blog post added."),
    updateBlogPostAsAdmin: (id, d) => adminAction(api.adminUpdateBlogPost(id, d), "Blog post updated."),
    deleteBlogPostAsAdmin: (id) => adminAction(api.adminDeleteBlogPost(id), "Blog post deleted."),

    addFAQItemAsAdmin: (d) => adminAction(api.adminCreateFaqItem(d), "FAQ item added."),
    updateFAQItemAsAdmin: (id, d) => adminAction(api.adminUpdateFaqItem(id, d), "FAQ item updated."),
    deleteFAQItemAsAdmin: (id) => adminAction(api.adminDeleteFaqItem(id), "FAQ item deleted."),

    addJobOpeningAsAdmin: (d) => adminAction(api.adminCreateJobOpening(d), "Job opening added."),
    updateJobOpeningAsAdmin: (id, d) => adminAction(api.adminUpdateJobOpening(id, d), "Job opening updated."),
    deleteJobOpeningAsAdmin: (id) => adminAction(api.adminDeleteJobOpening(id), "Job opening deleted."),

    addProductAsAdmin: (d) => adminAction(api.adminCreateProduct(d), "Product added."),
    updateProductAsAdmin: (id, d) => adminAction(api.adminUpdateProduct(id, d), "Product updated."),
    deleteProductAsAdmin: (id) => adminAction(api.adminDeleteProduct(id), "Product deleted."),

    deleteReviewAsAdmin: (id) => adminAction(api.adminDeleteReview(id), "Review deleted."),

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

    adminAddRepairRequestInContext: (d) =>
      adminAction(api.adminCreateRepairRequest(d), "Repair request added."),
    adminUpdateRepairRequestInContext: (id, d) =>
      adminAction(api.adminUpdateRepairRequest(id, d), "Repair request updated."),
    adminDeleteRepairRequestInContext: (id) =>
      adminAction(api.adminDeleteRepairRequest(id), "Repair request deleted."),
    toggleRepairVisibility: (recordId, isPublic) =>
      adminAction(api.adminUpdateRepairRequest(recordId, { isPublic }), "Visibility updated."),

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
