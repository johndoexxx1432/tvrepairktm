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
  markNotificationAsRead: (notificationId: string) => void;
  markAllCurrentUserNotificationsAsRead: () => void;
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
  const [isLoading, setIsLoading] = useState(true);

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [faqItems, setFaqItems] = useState<FAQItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [repairRequests, setRepairRequests] = useState<RepairRequest[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [jobOpenings, setJobOpenings] = useState<JobOpening[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activePostComments, setActivePostComments] = useState<BlogComment[]>([]);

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
        ? repairRequestsResult.value
        : []
    );

    setProducts(
      productsResult.status === "fulfilled" ? productsResult.value : []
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
    return repairRequests.find((r) => r.id === id)
      || api.fetchRepairRequests().then((list) => list.find((r) => r.id === id));
  };

  const addRepairRequest = async (requestData: any): Promise<RepairRequest | undefined> => {
    try {
      const newRequest = await api.submitRepairRequest(requestData);
      await fetchData();
      addToast(`Repair request submitted!`, "success");
      return newRequest;
    } catch (error: any) {
      addToast(error.message, "error");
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

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId ? { ...notification, isRead: true } : notification
      )
    );
  };

  const markAllCurrentUserNotificationsAsRead = () => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.isRead ? notification : { ...notification, isRead: true }
      )
    );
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
    unreadNotificationCount: notifications.filter(n => !n.isRead).length,
    isLoading,
    refetchData: fetchData,
    addRepairRequest,
    getRepairRequestById,
    submitReview,
    loadCommentsForPost,
    submitNewComment,
    logGeminiQuery,
    subscribeNewsletter,
    markNotificationAsRead,
    markAllCurrentUserNotificationsAsRead,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
