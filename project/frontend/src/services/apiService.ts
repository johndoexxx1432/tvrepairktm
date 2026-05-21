import axios from "axios";

export type ApiErrorKind = "cors" | "network" | "timeout" | "validation" | "auth" | "server" | "unknown";

export class ApiRequestError extends Error {
  status?: number;
  kind: ApiErrorKind;
  details?: unknown;

  constructor(message: string, kind: ApiErrorKind = "unknown", status?: number, details?: unknown) {
    super(message);
    this.name = "ApiRequestError";
    this.kind = kind;
    this.status = status;
    this.details = details;
  }
}

export const getApiErrorMessage = (error: unknown) => {
  if (error instanceof ApiRequestError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
};


// ===============================================
// BASE URL
// ===============================================
const fallbackBaseByMode: Record<string, string> = {
  development: "http://localhost:3000/api",
};

const resolvedEnvBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");
const normalizeBaseUrl = (baseUrl?: string) => {
  if (!baseUrl) return baseUrl;

  try {
    return new URL(baseUrl).toString().replace(/\/$/, "");
  } catch (error) {
    console.warn("Invalid VITE_API_BASE_URL; using raw value.", error);
  }

  return baseUrl;
};
const resolveOriginBase = () => {
  if (typeof window === "undefined") return undefined;

  const { host, origin } = window.location;
  const normalizedOrigin = origin.replace(/\/$/, "");

  return `${normalizedOrigin}/api`;
};

const originBase = resolveOriginBase();
const modeFallback = fallbackBaseByMode[import.meta.env.MODE];

// Prefer explicit env config, then the host that served the frontend, and finally
// fall back to the per-mode default (or localhost). This ensures we don't silently
// call production APIs when deploying the frontend to another host without setting
// VITE_API_BASE_URL.
const fallbackBase = import.meta.env.PROD
  ? originBase || modeFallback || "http://localhost:3000/api"
  : modeFallback || originBase || "http://localhost:3000/api";

const BASE_URL = normalizeBaseUrl(resolvedEnvBase) || fallbackBase;
if (!resolvedEnvBase) {
  console.warn(
    `VITE_API_BASE_URL is not set; falling back to ${BASE_URL}. ` +
      "Set VITE_API_BASE_URL to explicitly target the correct API host.",
  );
}

// ===============================================
// Axios Instance
// ===============================================
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 12000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const updateMyProfileWithImage = async (
  formData: FormData,
  onProgress?: (progress: number) => void,
) =>
  (
    await api.put(`/users/me`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (event) => {
        if (!event.total) return;
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress?.(percent);
      },
    })
  ).data;

// Inject JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["Authorization"] = `Bearer ${token}`;

  const method = (config.method || "get").toLowerCase();
  const isMutationMethod = ["post", "put", "patch", "delete"].includes(method);

  if (
    isMutationMethod &&
    typeof navigator !== "undefined" &&
    !navigator.onLine
  ) {
    return Promise.reject(
      new Error("You're offline. Please try again online."),
    );
  }

  return config;
});
// Normalize API errors so UIs and toasts show meaningful information
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const responseData = error?.response?.data;
    const serverMessage = responseData?.message || responseData?.error;
    const serverCode = responseData?.code || error?.code;

    if (error?.code === "ECONNABORTED") {
      return Promise.reject(
        new ApiRequestError(
          "Request timed out. Please check your connection and try again.",
          "timeout",
        ),
      );
    }

    if (!error?.response) {
      const message =
        error?.message === "Network Error"
          ? "Network request failed. If the internet is working, this is often caused by CORS or the API server being unreachable."
          : error?.message || "Network request failed. Please try again.";
      return Promise.reject(new ApiRequestError(message, "network"));
    }

    if (serverCode === "CORS_ORIGIN_BLOCKED") {
      return Promise.reject(
        new ApiRequestError(
          serverMessage || "This website origin is not allowed by the API CORS configuration.",
          "cors",
          status,
          responseData,
        ),
      );
    }

    if (status === 400 || status === 422) {
      return Promise.reject(
        new ApiRequestError(
          serverMessage || "Please check the highlighted form fields and try again.",
          "validation",
          status,
          responseData?.errors || responseData,
        ),
      );
    }

    if (status === 401 || status === 403) {
      return Promise.reject(
        new ApiRequestError(
          serverMessage || "You are not authorized for this action.",
          "auth",
          status,
          responseData,
        ),
      );
    }

    if (status === 413) {
      return Promise.reject(
        new ApiRequestError(
          serverMessage || "The image is too large. Please choose a smaller image.",
          "validation",
          status,
          responseData,
        ),
      );
    }

    if (status >= 500) {
      return Promise.reject(
        new ApiRequestError(
          serverMessage || "Server error. Please try again in a few minutes.",
          "server",
          status,
          responseData,
        ),
      );
    }

    return Promise.reject(
      new ApiRequestError(
        serverMessage || `Request failed${status ? ` (HTTP ${status})` : ""}.`,
        "unknown",
        status,
        responseData,
      ),
    );
  },
);
// Normal GET requests intentionally avoid automatic cache-busting so browser and
// service-worker stale-while-revalidate caches can be reused. Use manualFresh()
// only for user-triggered/admin-critical freshness checks.
export const manualFresh = () => ({ params: { t: Date.now() } });

const publicGetInFlight = new Map<string, Promise<any>>();

const publicGet = async <T = any>(path: string): Promise<T> => {
  const key = path.replace(/[?&](?:t|_|cachebuster)=\d+/gi, "");
  const existing = publicGetInFlight.get(key);
  if (existing) return existing;

  const request = api.get(path).then((response) => response.data as T);
  publicGetInFlight.set(key, request);

  try {
    return await request;
  } finally {
    publicGetInFlight.delete(key);
  }
};

// ===================================================
// CONTENT FETCHERS
// ===================================================
export const fetchPageContent = async (slug) => publicGet(`/content/${slug}`);

export const updatePageContent = async (slug, content) =>
  (await api.put(`/content/${slug}`, { content })).data;

export const fetchFAQItems = async () => publicGet(`/content/faq-items`);

export const fetchHeroSlides = async () => publicGet(`/content/hero-slides`);

export const fetchBlogPosts = async () => publicGet(`/blog/posts`);

export const fetchReviews = async () => publicGet(`/reviews`);

export const fetchRepairRequests = async () => (await api.get(`/repairs`)).data;

export const fetchProducts = async () => publicGet(`/products`);

export const fetchJobOpenings = async () => publicGet(`/content/job-openings`);

export const checkHealth = async () => publicGet(`/health`);

export const fetchCommentsForPost = async (postId) =>
  (await api.get(`/blog/posts/${postId}/comments`)).data;

export const submitComment = async (commentData) =>
  (await api.post(`/blog/posts/${commentData.postId}/comments`, commentData))
    .data;

export const subscribeToNewsletter = async (email) =>
  (await api.post(`/newsletter/subscribe`, { email })).data;

export const submitRepairRequest = async (data) =>
  (await api.post(`/repairs`, data)).data;

export const submitReview = async (data) =>
  (await api.post(`/reviews`, data)).data;

export const logActivity = async (data) =>
  (await api.post(`/activity`, data)).data;

// ===================================================
// NOTIFICATIONS
// ===================================================
export const fetchNotifications = async (
  params: { take?: number; skip?: number } = {},
) =>
  (
    await api.get(`/notifications`, {
      params: { take: params.take ?? 20, skip: params.skip ?? 0 },
    })
  ).data;

export const fetchUnreadNotificationCount = async () =>
  (await api.get(`/notifications/unread-count`)).data;

export const markNotificationRead = async (id: string) =>
  (await api.patch(`/notifications/${id}/read`)).data;

export const markNotificationsRead = async (ids: string[]) =>
  (await api.post(`/notifications/read`, { ids })).data;

export const markAllNotificationsRead = async () =>
  (await api.post(`/notifications/read-all`)).data;

export const deleteNotification = async (id: string) =>
  (await api.delete(`/notifications/${id}`)).data;

export const fetchPushPublicKey = async () =>
  (await api.get(`/push/public-key`)).data;

export const subscribePush = async (subscription: PushSubscription) =>
  (await api.post(`/push/subscribe`, subscription.toJSON())).data;

export const unsubscribePush = async (endpoint: string) =>
  (await api.delete(`/push/unsubscribe`, { data: { endpoint } })).data;

// ===================================================
// AUTH
// ===================================================
export const getMe = async () => (await api.get(`/auth/me`)).data;

export const login = async (credentials) =>
  (await api.post(`/auth/login`, credentials)).data;

export const register = async (data) =>
  (await api.post(`/auth/register`, data)).data;

export const socialLogin = async (provider: string, token: string) =>
  (await api.post(`/auth/social/${provider}`, { token })).data;

export const updateMyProfile = async (
  data: FormData | Record<string, unknown>,
  onProgress?: (progress: number) => void,
) => {
  if (data instanceof FormData) {
    return updateMyProfileWithImage(data, onProgress);
  }

  return (await api.put(`/users/me`, data)).data;
};

export const changeMyPassword = async (oldPassword, newPassword) =>
  (await api.post(`/users/me/change-password`, { oldPassword, newPassword }))
    .data;

export const requestPasswordReset = async (email) =>
  (await api.post(`/auth/forgot-password`, { email })).data;

export const resetPassword = async (token, newPassword) =>
  (await api.post(`/auth/reset-password`, { token, newPassword })).data;

export const updateMyPreferences = async (prefs) =>
  (await api.put(`/users/me/preferences`, prefs)).data;

// ===================================================
// ADMIN — FAQ / Hero / Blog / Jobs / Products
// ===================================================
export const adminCreateFaqItem = async (data) =>
  (await api.post(`/content/faq-items`, data)).data;

export const adminUpdateFaqItem = async (id, data) =>
  (await api.put(`/content/faq-items/${id}`, data)).data;

export const adminDeleteFaqItem = async (id) =>
  (await api.delete(`/content/faq-items/${id}`)).data;

export const adminCreateHeroSlide = async (data) =>
  (await api.post(`/content/hero-slides`, data)).data;

export const adminUpdateHeroSlide = async (id, data) =>
  (await api.put(`/content/hero-slides/${id}`, data)).data;

export const adminDeleteHeroSlide = async (id) =>
  (await api.delete(`/content/hero-slides/${id}`)).data;

export const adminCreateBlogPost = async (data) =>
  (await api.post(`/blog/posts`, data)).data;

export const adminUpdateBlogPost = async (id, data) =>
  (await api.put(`/blog/posts/${id}`, data)).data;

export const adminDeleteBlogPost = async (id) =>
  (await api.delete(`/blog/posts/${id}`)).data;

export const adminCreateJobOpening = async (data) =>
  (await api.post(`/content/job-openings`, data)).data;

export const adminUpdateJobOpening = async (id, data) =>
  (await api.put(`/content/job-openings/${id}`, data)).data;

export const adminDeleteJobOpening = async (id) =>
  (await api.delete(`/content/job-openings/${id}`)).data;

export const adminCreateProduct = async (data) =>
  (await api.post(`/products`, data)).data;

export const adminUpdateProduct = async (id, data) =>
  (await api.put(`/products/${id}`, data)).data;

export const adminDeleteProduct = async (id) =>
  (await api.delete(`/products/${id}`)).data;

export const adminDeleteReview = async (id) =>
  (await api.delete(`/reviews/${id}`)).data;

// ===================================================
// ADMIN — USERS
// ===================================================
export const adminFetchAllUsers = async () => (await api.get(`/users`)).data;

export const adminCreateUser = async (data) =>
  (await api.post(`/users`, data)).data;

export const adminUpdateUser = async (id, data) =>
  (await api.put(`/users/${id}`, data)).data;

export const adminDeleteUser = async (id) =>
  (await api.delete(`/users/${id}`)).data;

// ===================================================
// ADMIN — COMMENTS
// ===================================================
export const adminFetchAllComments = async () =>
  (await api.get(`/blog/comments/all`)).data;

export const adminReplyToComment = async (commentId, replyData) =>
  (await api.put(`/blog/comments/${commentId}/reply`, replyData)).data;

export const adminDeleteComment = async (commentId) =>
  (await api.delete(`/blog/comments/${commentId}`)).data;

// ===================================================
// ADMIN — REPAIR REQUESTS
// ===================================================
export const adminCreateRepairRequest = async (data) =>
  (await api.post(`/repairs/admin`, data)).data;

export const adminUpdateRepairRequest = async (id, data) =>
  (await api.put(`/repairs/${id}`, data)).data;

export const adminDeleteRepairRequest = async (id) =>
  (await api.delete(`/repairs/${id}`)).data;

export const adminFetchRepairExportData = async (params) =>
  (await api.get(`/repairs/admin/export`, { params })).data;

export const adminMarkRepairViewed = async (id) =>
  (await api.patch(`/repairs/${id}/admin-viewed`)).data;

// ===================================================
// ADMIN — SYSTEM LOGS / EMAIL CAMPAIGNS
// ===================================================
export const adminFetchActivityLog = async () =>
  (await api.get(`/activity`)).data;

export const adminFetchNewsletterSubscriptions = async () =>
  (await api.get(`/newsletter`)).data;

export const adminDeleteNewsletterSubscription = async (id) =>
  (await api.delete(`/newsletter/${id}`)).data;

export const adminFetchEmailCampaigns = async () =>
  (await api.get(`/emails`)).data;

export const adminSendNewsletterEmail = async (subject: string, body: string) =>
  (await api.post(`/emails/send`, { subject, body })).data;

export const adminDeleteEmailCampaign = async (id) =>
  (await api.delete(`/emails/${id}`)).data;
