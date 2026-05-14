import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  ReactNode,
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
import { readCache, writeCache } from "../utils/clientCache";
import { updateAppBadge } from "../services/pushService";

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
  hasMoreNotifications: boolean;

  refetchData: () => Promise<void>;
  getRepairRequestById: (id: string) => Promise<RepairRequest | undefined>;
  addRepairRequest: (
    requestData: Omit<
      RepairRequest,
      "id" | "status" | "submissionDate" | "lastUpdateDate"
    >,
  ) => Promise<RepairRequest | undefined>;
  submitReview: (
    reviewData: Omit<Review, "id" | "timestamp">,
  ) => Promise<Review | undefined>;
  loadCommentsForPost: (postId: string) => Promise<void>;
  submitNewComment: (commentData: {
    postId: string;
    authorName: string;
    authorEmailOrPhone?: string;
    content: string;
  }) => Promise<BlogComment | undefined>;
  fetchNotifications: (options?: {
    append?: boolean;
    take?: number;
    skip?: number;
    silent?: boolean;
  }) => Promise<void>;
  loadMoreNotifications: () => Promise<void>;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  markAllCurrentUserNotificationsAsRead: () => Promise<void>;
  deleteCurrentUserNotification: (notificationId: string) => Promise<void>;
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
  const [isLoading, setIsLoading] = useState(false);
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
  const [hasMoreNotifications, setHasMoreNotifications] = useState(false);
  const notificationsFetchRef = useRef<Promise<void> | null>(null);
  const dataFetchRef = useRef<Promise<void> | null>(null);
  const [activePostComments, setActivePostComments] = useState<BlogComment[]>(
    [],
  );

  const normalizeNotification = (notification: any): AppNotification => ({
    ...notification,
    timestamp:
      notification.timestamp ||
      notification.createdAt ||
      new Date().toISOString(),
    link:
      typeof notification.link === "string"
        ? notification.link.replace(/^#/, "")
        : notification.link,
  });

  const notificationCacheKey = currentUser
    ? `data:notifications:${currentUser.id}`
    : "data:notifications";
  const notificationCountCacheKey = currentUser
    ? `data:notifications-unread:${currentUser.id}`
    : "data:notifications-unread";

  const applyUnreadCount = useCallback(
    (count: number) => {
      const safeCount = Math.max(Number(count) || 0, 0);
      setUnreadNotificationCount(safeCount);
      if (currentUser) writeCache(notificationCountCacheKey, safeCount);
      updateAppBadge(safeCount).catch(() => undefined);
    },
    [currentUser, notificationCountCacheKey],
  );

  const fetchNotifications = useCallback(
    async (
      options: {
        append?: boolean;
        take?: number;
        skip?: number;
        silent?: boolean;
      } = {},
    ) => {
      if (!currentUser) {
        setNotifications([]);
        applyUnreadCount(0);
        setHasMoreNotifications(false);
        return;
      }

      if (notificationsFetchRef.current && !options.append)
        return notificationsFetchRef.current;

      const take = options.take ?? 20;
      const skip = options.skip ?? (options.append ? notifications.length : 0);

      const run = (async () => {
        if (!options.silent) setIsNotificationsLoading(true);
        try {
          const [items, unreadResult] = await Promise.all([
            api.fetchNotifications({ take, skip }),
            api.fetchUnreadNotificationCount(),
          ]);
          const normalizedItems = items.map(normalizeNotification);
          setNotifications((prev) => {
            const next = options.append
              ? [
                  ...prev,
                  ...normalizedItems.filter(
                    (item: AppNotification) =>
                      !prev.some((existing) => existing.id === item.id),
                  ),
                ]
              : normalizedItems;
            writeCache(notificationCacheKey, next);
            return next;
          });
          setHasMoreNotifications(normalizedItems.length === take);
          applyUnreadCount(Number(unreadResult?.count || 0));
        } catch (error) {
          console.error("Failed to fetch notifications:", error);
        } finally {
          if (!options.silent) setIsNotificationsLoading(false);
          notificationsFetchRef.current = null;
        }
      })();

      notificationsFetchRef.current = run;
      return run;
    },
    [applyUnreadCount, currentUser, notificationCacheKey, notifications.length],
  );

  const hydrateFromCache = useCallback(() => {
    const cachedHeroSlides = readCache<HeroSlide[]>("data:hero-slides")?.data;
    const cachedBlogPosts = readCache<BlogPost[]>("data:blog-posts")?.data;
    const cachedFaqItems = readCache<FAQItem[]>("data:faq-items")?.data;
    const cachedReviews = readCache<Review[]>("data:reviews")?.data;
    const cachedProducts = readCache<Product[]>("data:products")?.data;
    const cachedJobOpenings =
      readCache<JobOpening[]>("data:job-openings")?.data;
    const cachedNotifications = currentUser
      ? readCache<AppNotification[]>(notificationCacheKey)?.data
      : undefined;
    const cachedUnreadCount = currentUser
      ? readCache<number>(notificationCountCacheKey)?.data
      : undefined;

    if (cachedHeroSlides) setHeroSlides(cachedHeroSlides);
    if (cachedBlogPosts) setBlogPosts(cachedBlogPosts);
    if (cachedFaqItems) setFaqItems(cachedFaqItems);
    if (cachedReviews) setReviews(cachedReviews);
    if (cachedProducts)
      setProducts(
        cachedProducts.map((product) => ({
          ...product,
          imageUrls: sanitizeImageUrls(product.imageUrls),
        })),
      );
    if (cachedJobOpenings) setJobOpenings(cachedJobOpenings);
    if (cachedNotifications)
      setNotifications(cachedNotifications.map(normalizeNotification));
    if (typeof cachedUnreadCount === "number")
      applyUnreadCount(cachedUnreadCount);

    return Boolean(
      cachedHeroSlides ||
      cachedBlogPosts ||
      cachedFaqItems ||
      cachedReviews ||
      cachedProducts ||
      cachedJobOpenings ||
      cachedNotifications,
    );
  }, [
    applyUnreadCount,
    currentUser,
    notificationCacheKey,
    notificationCountCacheKey,
  ]);

  const fetchData = useCallback(
    async (manual = false) => {
      const hadCache = hydrateFromCache();
      if (dataFetchRef.current && !manual) return dataFetchRef.current;
      if (manual || !hadCache) setIsLoading(true);

      const applyResult = <T,>(
        result: PromiseSettledResult<T>,
        cacheKey: string,
        setter: (value: T) => void,
        _currentValue?: T,
      ) => {
        if (result.status === "fulfilled") {
          writeCache(cacheKey, result.value);
          setter(result.value);
          return;
        }

        console.warn(
          `Global data refresh failed for ${cacheKey}:`,
          result.reason,
        );
      };

      const run = (async () => {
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
            currentUser
              ? api.fetchRepairRequests()
              : Promise.resolve([] as RepairRequest[]),
            api.fetchProducts(),
            api.fetchJobOpenings(),
          ]);

          applyResult(heroSlidesResult, "data:hero-slides", setHeroSlides);
          applyResult(blogPostsResult, "data:blog-posts", setBlogPosts);
          applyResult(faqItemsResult, "data:faq-items", setFaqItems);
          applyResult(reviewsResult, "data:reviews", setReviews);
          applyResult(jobOpeningsResult, "data:job-openings", setJobOpenings);

          if (repairRequestsResult.status === "fulfilled") {
            const repaired = repairRequestsResult.value.map((request) => ({
              ...request,
              issueImageUrls: sanitizeImageUrls(request.issueImageUrls),
            }));
            // Repair requests can contain private customer details; keep them in memory only.
            setRepairRequests(repaired);
          } else {
            console.warn(
              "Repair request refresh failed:",
              repairRequestsResult.reason,
            );
          }

          if (productsResult.status === "fulfilled") {
            const cleanProducts = productsResult.value.map((product) => ({
              ...product,
              imageUrls: sanitizeImageUrls(product.imageUrls),
            }));
            writeCache("data:products", cleanProducts);
            setProducts(cleanProducts);
          } else {
            console.warn("Product refresh failed:", productsResult.reason);
          }
        } catch (error: any) {
          console.error("Global data fetch failed:", error);
          if (manual)
            addToast(
              "Some data could not be refreshed. Showing cached data when available.",
              "error",
            );
        } finally {
          setIsLoading(false);
          dataFetchRef.current = null;
        }
      })();

      dataFetchRef.current = run;
      return run;
    },
    [addToast, hydrateFromCache, currentUser],
  );

  useEffect(() => {
    hydrateFromCache();
    fetchData(false);
  }, [fetchData, hydrateFromCache]);

  const getRepairRequestById = async (
    id: string,
  ): Promise<RepairRequest | undefined> => {
    const normalizedId = id.trim();
    return (
      repairRequests.find(
        (r) => r.id === normalizedId || r.ticketNo === normalizedId,
      ) ||
      api
        .fetchRepairRequests()
        .then((list) =>
          list.find(
            (r) => r.id === normalizedId || r.ticketNo === normalizedId,
          ),
        )
    );
  };

  const addRepairRequest = async (
    requestData: any,
  ): Promise<RepairRequest | undefined> => {
    try {
      const newRequest = await api.submitRepairRequest(requestData);
      await Promise.all([fetchData(), fetchNotifications()]);
      const ticketMessage = newRequest?.ticketNo
        ? ` Repair ticket: ${newRequest.ticketNo}.`
        : "";
      addToast(
        `Repair request submitted!${ticketMessage} You can track it from the Track page.`,
        "success",
      );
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

  const loadCommentsForPost = useCallback(
    async (postId: string) => {
      try {
        const comments = await api.fetchCommentsForPost(postId);
        setActivePostComments(comments);
      } catch (error: any) {
        addToast(error.message, "error");
      }
    },
    [addToast],
  );

  const submitNewComment = async (
    commentData: any,
  ): Promise<BlogComment | undefined> => {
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
    api
      .logActivity({
        actionType: ActivityActionType.GEMINI_QUERY,
        description: `User asked: ${question.substring(0, 80)}...`,
        details: { question, answer },
      })
      .catch(() => {});
  };

  const markNotificationAsRead = async (notificationId: string) => {
    const existing = notifications.find(
      (notification) => notification.id === notificationId,
    );

    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === notificationId
          ? { ...notification, isRead: true }
          : notification,
      ),
    );
    if (existing && !existing.isRead) {
      applyUnreadCount(unreadNotificationCount - 1);
    }

    try {
      await api.markNotificationRead(notificationId);
      const unreadResult = await api.fetchUnreadNotificationCount();
      applyUnreadCount(Number(unreadResult?.count || 0));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      await fetchNotifications();
    }
  };

  const markAllCurrentUserNotificationsAsRead = async () => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.isRead ? notification : { ...notification, isRead: true },
      ),
    );
    applyUnreadCount(0);

    try {
      await api.markAllNotificationsRead();
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
      await fetchNotifications();
    }
  };

  const loadMoreNotifications = async () => {
    if (!hasMoreNotifications || isNotificationsLoading) return;
    await fetchNotifications({
      append: true,
      skip: notifications.length,
      take: 20,
    });
  };

  const deleteCurrentUserNotification = async (notificationId: string) => {
    const existing = notifications.find(
      (notification) => notification.id === notificationId,
    );
    setNotifications((prev) => {
      const next = prev.filter(
        (notification) => notification.id !== notificationId,
      );
      writeCache(notificationCacheKey, next);
      return next;
    });
    if (existing && !existing.isRead)
      applyUnreadCount(unreadNotificationCount - 1);

    try {
      await api.deleteNotification(notificationId);
      const unreadResult = await api.fetchUnreadNotificationCount();
      applyUnreadCount(Number(unreadResult?.count || 0));
    } catch (error) {
      console.error("Failed to delete notification:", error);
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
    hasMoreNotifications,
    refetchData: () => fetchData(true),
    addRepairRequest,
    getRepairRequestById,
    submitReview,
    loadCommentsForPost,
    submitNewComment,
    logGeminiQuery,
    subscribeNewsletter,
    fetchNotifications,
    loadMoreNotifications,
    markNotificationAsRead,
    markAllCurrentUserNotificationsAsRead,
    deleteCurrentUserNotification,
  };

  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setHasMoreNotifications(false);
      applyUnreadCount(0);
      return;
    }

    fetchNotifications({ silent: true });

    let intervalId: number | undefined;
    const startPolling = () => {
      if (intervalId) window.clearInterval(intervalId);
      intervalId = window.setInterval(
        () => {
          fetchNotifications({ silent: true });
        },
        document.hidden ? 120000 : 30000,
      );
    };

    const handleVisibilityChange = () => {
      startPolling();
      if (!document.hidden) fetchNotifications({ silent: true });
    };

    startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      if (intervalId) window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [applyUnreadCount, currentUser, fetchNotifications]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
