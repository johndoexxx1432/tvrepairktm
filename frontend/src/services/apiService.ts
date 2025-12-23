import axios from "axios";

// ===============================================
// BASE URL
// ===============================================
const fallbackBaseByMode: Record<string, string> = {
  development: "http://localhost:3000/api",
  staging: "https://staging.rucg.xyz/api",
  production: "https://www.rucg.xyz/api",
};

const resolvedEnvBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");
const originBase =
  typeof window !== "undefined"
    ? `${window.location.origin.replace(/\/$/, "")}/api`
    : undefined;
const fallbackBase =
  originBase ||
  fallbackBaseByMode[import.meta.env.MODE] ||
  "http://localhost:3000/api";

const BASE_URL = resolvedEnvBase || fallbackBase;

console.log("🌍 API BASE URL:", BASE_URL);

// ===============================================
// Axios Instance
// ===============================================
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Inject JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["Authorization"] = `Bearer ${token}`;
  return config;
});

// Cache buster
const bust = () => ({ params: { t: Date.now() } });

// ===================================================
// CONTENT FETCHERS
// ===================================================
   export const fetchPageContent = async (slug) =>
  (await api.get(`/content/${slug}`, bust())).data;

export const updatePageContent = async (slug, content) =>
  (await api.put(`/content/${slug}`, { content })).data;

export const fetchFAQItems = async () =>
  (await api.get(`/content/faq-items`, bust())).data;

export const fetchHeroSlides = async () =>
  (await api.get(`/content/hero-slides`, bust())).data;

export const fetchBlogPosts = async () =>
  (await api.get(`/blog/posts`, bust())).data;

export const fetchReviews = async () =>
  (await api.get(`/reviews`, bust())).data;

export const fetchRepairRequests = async () =>
  (await api.get(`/repairs`, bust())).data;

export const fetchProducts = async () =>
  (await api.get(`/products`, bust())).data;

export const fetchJobOpenings = async () =>
  (await api.get(`/content/job-openings`, bust())).data;

export const fetchCommentsForPost = async (postId) =>
  (await api.get(`/blog/posts/${postId}/comments`, bust())).data;

export const submitComment = async (commentData) =>
  (await api.post(`/blog/posts/${commentData.postId}/comments`, commentData)).data;

export const subscribeToNewsletter = async (email) =>
  (await api.post(`/newsletter`, { email })).data;

export const submitRepairRequest = async (data) =>
  (await api.post(`/repairs`, data)).data;

export const submitReview = async (data) =>
  (await api.post(`/reviews`, data)).data;

export const logActivity = async (data) =>
  (await api.post(`/content/activity-log`, data)).data;



// ===================================================
// AUTH
// ===================================================
export const getMe = async () =>
  (await api.get(`/auth/me`)).data;

export const login = async (credentials) =>
  (await api.post(`/auth/login`, credentials)).data;

export const register = async (data) =>
  (await api.post(`/auth/register`, data)).data;

export const socialLogin = async (provider, token) =>
  (await api.post(`/auth/social/${provider}`, { token })).data;

export const updateMyProfile = async (data) =>
  (await api.put(`/auth/profile`, data)).data;

export const changeMyPassword = async (data) =>
  (await api.put(`/auth/password`, data)).data;

export const requestPasswordReset = async (email) =>
  (await api.post(`/auth/forgot-password`, { email })).data;

export const resetPassword = async (token, newPassword) =>
  (await api.post(`/auth/reset-password`, { token, newPassword })).data;

export const updateMyPreferences = async (prefs) =>
  (await api.put(`/auth/preferences`, prefs)).data;


// ===================================================
// ADMIN — FAQ / Hero / Blog / Jobs / Products
// ===================================================
export const adminCreateFaqItem = async (data) =>
  (await api.post(`/admin/faq-items`, data)).data;

export const adminUpdateFaqItem = async (id, data) =>
  (await api.put(`/admin/faq-items/${id}`, data)).data;

export const adminDeleteFaqItem = async (id) =>
  (await api.delete(`/admin/faq-items/${id}`)).data;

export const adminCreateHeroSlide = async (data) =>
  (await api.post(`/admin/hero-slides`, data)).data;

export const adminUpdateHeroSlide = async (id, data) =>
  (await api.put(`/admin/hero-slides/${id}`, data)).data;

export const adminDeleteHeroSlide = async (id) =>
  (await api.delete(`/admin/hero-slides/${id}`)).data;

export const adminCreateBlogPost = async (data) =>
  (await api.post(`/admin/blog-posts`, data)).data;

export const adminUpdateBlogPost = async (id, data) =>
  (await api.put(`/admin/blog-posts/${id}`, data)).data;

export const adminDeleteBlogPost = async (id) =>
  (await api.delete(`/admin/blog-posts/${id}`)).data;

export const adminCreateJobOpening = async (data) =>
  (await api.post(`/admin/job-openings`, data)).data;

export const adminUpdateJobOpening = async (id, data) =>
  (await api.put(`/admin/job-openings/${id}`, data)).data;

export const adminDeleteJobOpening = async (id) =>
  (await api.delete(`/admin/job-openings/${id}`)).data;

export const adminCreateProduct = async (data) =>
  (await api.post(`/admin/products`, data)).data;

export const adminUpdateProduct = async (id, data) =>
  (await api.put(`/admin/products/${id}`, data)).data;

export const adminDeleteProduct = async (id) =>
  (await api.delete(`/admin/products/${id}`)).data;

export const adminDeleteReview = async (id) =>
  (await api.delete(`/admin/reviews/${id}`)).data;

// ===================================================
// ADMIN — USERS
// ===================================================
export const adminFetchAllUsers = async () =>
  (await api.get(`/admin/users`)).data;

export const adminCreateUser = async (data) =>
  (await api.post(`/admin/users`, data)).data;

export const adminUpdateUser = async (id, data) =>
  (await api.put(`/admin/users/${id}`, data)).data;

export const adminDeleteUser = async (id) =>
  (await api.delete(`/admin/users/${id}`)).data;

// ===================================================
// ADMIN — COMMENTS
// ===================================================
export const adminFetchAllComments = async () =>
  (await api.get(`/admin/comments`)).data;

export const adminReplyToComment = async (commentId, replyData) =>
  (await api.post(`/admin/comments/${commentId}/reply`, replyData)).data;

export const adminDeleteComment = async (commentId) =>
  (await api.delete(`/admin/comments/${commentId}`)).data;



// ===================================================
// ADMIN — REPAIR REQUESTS
// ===================================================
export const adminCreateRepairRequest = async (data) =>
  (await api.post(`/admin/repairs`, data)).data;

export const adminUpdateRepairRequest = async (id, data) =>
  (await api.put(`/admin/repairs/${id}`, data)).data;

export const adminDeleteRepairRequest = async (id) =>
  (await api.delete(`/admin/repairs/${id}`)).data;

// ===================================================
// ADMIN — SYSTEM LOGS / EMAIL CAMPAIGNS
// ===================================================
export const adminFetchActivityLog = async () =>
  (await api.get(`/admin/activity-log`)).data;

export const adminFetchNewsletterSubscriptions = async () =>
  (await api.get(`/admin/newsletter-subscriptions`)).data;

export const adminDeleteNewsletterSubscription = async (id) =>
  (await api.delete(`/admin/newsletter-subscriptions/${id}`)).data;

export const adminFetchEmailCampaigns = async () =>
  (await api.get(`/admin/email-campaigns`)).data;

export const adminSendNewsletterEmail = async (data) =>
  (await api.post(`/admin/email-campaigns`, data)).data;

export const adminDeleteEmailCampaign = async (id) =>
  (await api.delete(`/admin/email-campaigns/${id}`)).data;
