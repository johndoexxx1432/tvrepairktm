import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode
} from "react";

import * as api from "../services/apiService";
import { useToast } from "./ToastContext";
import {
  RepairRequest,
  HeroSlide,
  BlogPost,
  FAQItem,
  BlogComment,
  AppNotification,
  Product,
  Review,
  JobOpening,
  ActivityActionType,
} from "../types";
import { useAuth } from "./AuthContext";

interface DataContextType {
  heroSlides: HeroSlide[];
  blogPosts: BlogPost[];
  faqItems: FAQItem[];
  reviews: Review[];
  repairRequests: RepairRequest[];
  products: Product[];
  jobOpenings: JobOpening[];
  notifications: AppNotification[];
  activePostComments: BlogComment[];
  unreadNotificationCount: number;
  isNotificationsLoading: boolean;
  isLoading: boolean;

  refetchData: () => Promise<void>;
  getRepairRequestById: (id: string) => Promise<RepairRequest | undefined>;
  addRepairRequest: (requestData: Omit<RepairRequest, "id" | "status" | "submissionDate" | "lastUpdateDate">) => Promise<RepairRequest | undefined>;
  submitReview: (reviewData: Omit<Review, "id" | "timestamp">) => Promise<Review | undefined>;
  loadCommentsForPost: (postId: string) => Promise<void>;
  submitNewComment: (commentData: {
    postId: string;
    authorName: string;
    authorEmailOrPhone?: string;
    content: string;
  }) => Promise<BlogComment | undefined>;
  fetchNotifications: () => Promise<void>;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  markAllCurrentUserNotificationsAsRead: () => Promise<void>;
  logGeminiQuery: (question: string, answer: string) => void;
  subscribeNewsletter: (email: string) => Promise<boolean>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within a DataProvider");
  return context;
};

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useToast();
  const { currentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const legacyImagePattern = /(?:^|\/)images\/(?:prod[1-2]|repair[1-3])\.jpg$/i;
  const sanitizeImageUrls = (urls?: string[]) => {
    if (!urls?.length) return urls;
    return urls.filter((url) => !legacyImagePattern.test(url.trim()));
  };

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [faqItems, setFaqItems] = useState<FAQItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [repairRequests, setRepairRequests] = useState<RepairRequest[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [jobOpenings, setJobOpenings] = useState<JobOpening[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(false);
  const [activePostComments, setActivePostComments] = useState<BlogComment[]>([]);

  const normalizeNotification = (notification: any): AppNotification => ({
    ...notification,
    timestamp: notification.timestamp || notification.createdAt || new Date().toISOString(),
    link: typeof notification.link === "string" ? notification.link.replace(/^#/, "") : notification.link,
  });

  const fetchNotifications = useCallback(async () => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadNotificationCount(0);
      return;
    }

    setIsNotificationsLoading(true);
    try {
      const [items, unreadResult] = await Promise.all([
        api.fetchNotifications({ take: 20, skip: 0 }),
        api.fetchUnreadNotificationCount(),
      ]);
      setNotifications(items.map(normalizeNotification));
      setUnreadNotificationCount(Number(unreadResult?.count || 0));
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setIsNotificationsLoading(false);
    }
  }, [currentUser]);
 const fetchData = useCallback(async () => {
  setIsLoading(true);

  try {
    const [
      heroSlidesResult,
      blogPostsResult,
      faqItemsResult,
      reviewsResult,
      repairRequestsResult,
      productsResult,
      jobOpeningsResult,
    ] = await Promise.allSettled([
      api.fetchHeroSlides(),
      api.fetchBlogPosts(),
      api.fetchFAQItems(),
      api.fetchReviews(),
      api.fetchRepairRequests(), // may 401
      api.fetchProducts(),
      api.fetchJobOpenings(),
    ]);

    setHeroSlides(
      heroSlidesResult.status === "fulfilled" ? heroSlidesResult.value : []
    );

    setBlogPosts(
      blogPostsResult.status === "fulfilled" ? blogPostsResult.value : []
    );

    setFaqItems(
      faqItemsResult.status === "fulfilled" ? faqItemsResult.value : []
    );

    setReviews(
      reviewsResult.status === "fulfilled" ? reviewsResult.value : []
    );

    setRepairRequests(
      repairRequestsResult.status === "fulfilled"
        ? repairRequestsResult.value.map((request) => ({
            ...request,
            issueImageUrls: sanitizeImageUrls(request.issueImageUrls),
          }))
        : []
    );

    setProducts(
      productsResult.status === "fulfilled"
        ? productsResult.value.map((product) => ({
            ...product,
            imageUrls: sanitizeImageUrls(product.imageUrls),
          }))
        : []
    );

    setJobOpenings(
      jobOpeningsResult.status === "fulfilled"
        ? jobOpeningsResult.value
        : []
    );
  } catch (error: any) {
    console.error("Global data fetch failed:", error);
    addToast("Some data could not be loaded.", "error");
  } finally {
    setIsLoading(false);
  }
}, [addToast]);


  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getRepairRequestById = async (id: string): Promise<RepairRequest | undefined> => {
    const normalizedId = id.trim();
    return repairRequests.find((r) => r.id === normalizedId || r.ticketNo === normalizedId)
      || api.fetchRepairRequests().then((list) => list.find((r) => r.id === normalizedId || r.ticketNo === normalizedId));
  };

  const addRepairRequest = async (requestData: any): Promise<RepairRequest | undefined> => {
    try {
      const newRequest = await api.submitRepairRequest(requestData);
      await Promise.all([fetchData(), fetchNotifications()]);
      const ticketMessage = newRequest?.ticketNo ? ` Repair ticket: ${newRequest.ticketNo}.` : "";
      addToast(`Repair request submitted!${ticketMessage} You can track it from the Track page.`, "success");
      return newRequest;
    } catch (error: any) {
      const serverMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message ||
        "Failed to submit repair request";
      addToast(serverMessage, "error");
      return undefined;
    }
  };

  const submitReview = async (reviewData: any): Promise<Review | undefined> => {
    try {
      const newReview = await api.submitReview(reviewData);
      await fetchData();
      addToast("Review submitted!", "success");
      return newReview;
    } catch (error: any) {
      addToast(error.message, "error");
      return undefined;
    }
  };

  const loadCommentsForPost = useCallback(async (postId: string) => {
    try {
      const comments = await api.fetchCommentsForPost(postId);
      setActivePostComments(comments);
    } catch (error: any) {
      addToast(error.message, "error");
    }
  }, [addToast]);

  const submitNewComment = async (commentData: any): Promise<BlogComment | undefined> => {
    try {
      const newComment = await api.submitComment(commentData);
      await loadCommentsForPost(commentData.postId);
      return newComment;
    } catch (error: any) {
      addToast(error.message, "error");
      return undefined;
    }
  };

  const subscribeNewsletter = async (email: string): Promise<boolean> => {
    try {
      await api.subscribeToNewsletter(email);
      addToast("Subscribed successfully!", "success");
      return true;
    } catch (error: any) {
      addToast(error.message, "error");
      return false;
    }
  };

  const logGeminiQuery = (question: string, answer: string) => {
    api.logActivity({
      actionType: ActivityActionType.GEMINI_QUERY,
      description: `User asked: ${question.substring(0, 80)}...`,
      details: { question, answer }
    }).catch(() => {});
  };

const markNotificationAsRead = async (notificationId: string) => {
    const existing = notifications.find((notification) => notification.id === notificationId);

    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId ? { ...notification, isRead: true } : notification
      )
    );
    if (existing && !existing.isRead) {
      setUnreadNotificationCount((count) => Math.max(count - 1, 0));
    }

    try {
      await api.markNotificationRead(notificationId);
      const unreadResult = await api.fetchUnreadNotificationCount();
      setUnreadNotificationCount(Number(unreadResult?.count || 0));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      await fetchNotifications();
    }
  };

  const markAllCurrentUserNotificationsAsRead = async () => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.isRead ? notification : { ...notification, isRead: true }
      )
    );
    setUnreadNotificationCount(0);

    try {
      await api.markAllNotificationsRead();
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
      await fetchNotifications();
    }
  };

  const value: DataContextType = {
    heroSlides,
    blogPosts,
    faqItems,
    reviews,
    repairRequests,
    products,
    jobOpenings,
    notifications,
    activePostComments,
    unreadNotificationCount,
    isNotificationsLoading,
    isLoading,
    refetchData: fetchData,
    addRepairRequest,
    getRepairRequestById,
    submitReview,
    loadCommentsForPost,
    submitNewComment,
    logGeminiQuery,
    subscribeNewsletter,
    fetchNotifications,
    markNotificationAsRead,
    markAllCurrentUserNotificationsAsRead,
  };
  
  useEffect(() => {
    fetchNotifications();

    if (!currentUser) return;

    const intervalId = window.setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => window.clearInterval(intervalId);
  }, [currentUser, fetchNotifications]);

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
