import React, {
  useEffect,
  useState,
  useCallback,
  useContext,
  createContext,
} from "react";

// This interface is defined here to break the circular dependency between types.ts and constants.ts
export interface FormFieldOption {
  value: string | number;
  label: string;
  tooltip?: string;
}

export enum UserRole {
  USER = "USER",
  //MODERATOR = "MODERATOR",
  ADMIN = "ADMIN",
}

export interface UserPreferences {
  enableInAppNotifications: boolean;
  [key: string]: any; // later added
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  role: UserRole;
  name?: string;
  contactNumber?: string;
  profilePictureUrl?: string;
  preferences?: any; //UserPreferences      replaced.
  socialProvider?: "google" | "facebook" | "x" | "github" | string;
  isVerified?: boolean;
  pointsBalance?: number;
  createdAt?: string;
}

export enum RepairStatus {
  SUBMITTED = "SUBMITTED",
  RECEIVED = "RECEIVED",
  DIAGNOSING = "DIAGNOSING",
  WAITING_PARTS = "WAITING_PARTS",
  REPAIRING = "REPAIRING",
  READY = "READY",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

export enum PaymentStatus {
  UNPAID = "UNPAID",
  PARTIAL = "PARTIAL",
  PAID = "PAID",
}

export enum TVType {
  LED = "LED",
  LCD = "LCD",
  OLED = "OLED",
  QLED = "QLED",
  PLASMA = "PLASMA",
  CRT = "CRT",
  OTHER = "OTHER",
}

export interface RepairRequest {
  id: string;
  ticketNo?: string;
  userId?: string | null;
  userName: string;
  customerEmail?: string;
  tvType: TVType;
  brand: string;
  model?: string;
  issueDescription: string;
  issueImageUrls?: string[];
  preferredPickupTime?: string | null; // ISO string when specified
  status: RepairStatus | string;
  submissionDate: string; // ISO string
  lastUpdateDate: string; // ISO string
  pickupAddress?: string;
  pickupCoordinates?: { latitude: number; longitude: number } | null;
  contactNumber?: string;
  notificationPreference?: "email" | "whatsapp";
  notifyOnUpdates?: boolean;
  adminNotes?: string;
  internalNotes?: string;
  estimatedCost?: number;
  actualCost?: number;
  paidAmount?: number;
  balanceAmount?: number;
  paymentStatus?: PaymentStatus | string;
  deliveryOption: "pickup" | "delivery-requested";
  deliveryCharge?: number;
  isPublic?: boolean;
  customerFeedback?: string;
  adminViewedAt?: string | null;
}

export type ToastMessage = {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
  visible?: boolean;
};

export type DeliveryDistanceOption = {
  label: string;
  baseCharge: number;
  notes?: string;
};

export type TextContentBlock = {
  type: "text";
  content: string;
};

export type ImageContentBlock = {
  type: "image";
  imageUrlsIndex: number;
  altText?: string;
  caption?: string;
};

export type ContentBlock = TextContentBlock | ImageContentBlock;

export enum PostStatus {
  Draft = "Draft",
  Published = "Published",
}

export interface BlogPost {
  content: string;
  authorId: string;
  id: string;
  title: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  //author: string;        replaced with avobe.
  snippet: string;
  fullContentBlocks: ContentBlock[];
  imageUrls?: string[];
  videoUrl?: string;
  audioUrl?: string;
  category?: string;
  status: PostStatus;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
  order: number;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  videoUrl?: string;
  ctaText: string;
  ctaLink: string;
  order: number;
  isActive: boolean;
  backgroundColor?: string;
  textColor?: string;
}

export interface PageHeader {
  title: string;
  subtitle?: string;
  backgroundImageUrl?: string;
  backgroundVideoUrl?: string;
}

// --- START About Us Page Dynamic Sections ---
interface SectionBase {
  id: string;
  order: number;
  title?: string;
  subtitle?: string;
  backgroundColor?: string;
  textColor?: string;
  backgroundImageUrl?: string;
  paddingTop?: string;
  paddingBottom?: string;
}

export type TextImageSide = "left" | "right";

export interface TextWithImageSection extends SectionBase {
  type: "textWithImage";
  textSide: TextImageSide;
  imageUrl: string;
  paragraphs: string[];
  ctaButtonText?: string;
  ctaButtonLink?: string;
}

export interface ImageGalleryItem {
  id: string;
  url: string;
  altText?: string;
  caption?: string;
}
export interface ImageGallerySection extends SectionBase {
  type: "imageGallery";
  images: ImageGalleryItem[];
  layout: "grid" | "carousel" | "masonry";
}

export interface VideoEmbedSection extends SectionBase {
  type: "videoEmbed";
  videoUrl: string;
  posterUrl?: string;
  caption?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
  bioSnippet: string;
  order: number;
}
export interface TeamShowcaseSection extends SectionBase {
  type: "teamShowcase";
  introductionText?: string;
  members: TeamMember[];
  displayStyle: "grid" | "list";
}

export interface CallToActionSection extends SectionBase {
  type: "callToAction";
  text: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
}

export interface IconGridItem {
  id: string;
  iconIdentifier: string;
  title: string;
  description: string;
}
export interface IconGridSection extends SectionBase {
  type: "iconGrid";
  items: IconGridItem[];
  columns: 2 | 3 | 4;
}

export interface FullWidthTextSection extends SectionBase {
  type: "fullWidthText";
  paragraphs: string[];
  alignment: "left" | "center" | "right";
}

export interface FullWidthMediaSection extends SectionBase {
  type: "fullWidthMedia";
  mediaUrl: string;
  mediaType: "image" | "video";
  caption?: string;
  overlayText?: string;
}

export interface LocationSection extends SectionBase {
  type: "location";
  address: string;
  mapEmbedUrl?: string;
  accessibilityInfo?: string;
}

export type AboutUsSectionType =
  | TextWithImageSection
  | ImageGallerySection
  | VideoEmbedSection
  | TeamShowcaseSection
  | CallToActionSection
  | IconGridSection
  | FullWidthTextSection
  | FullWidthMediaSection
  | LocationSection;

export interface AboutUsPageContent {
  id: string;
  header: { title: string; subtitle: string };
  sections: any[];
  //header: PageHeader;    replaced with avobe, can uncomment if needed.
  //sections: AboutUsSectionType[];          replaced with avobe, can uncomment if needed.
  headerBackgroundImageUrl?: string;
  headerBackgroundVideoUrl?: string;
}
// --- END About Us Page Dynamic Sections ---

export interface ServiceItemDetail {
  id: string;
  iconIdentifier: string;
  title: string;
  description: string;
  order: number;
  imageUrl?: string;
}

export interface BrandItem {
  id: string;
  name: string;
  logoUrl: string;
  order: number;
}

export interface ServicesPageServiceItemsSection {
  title: string;
  backgroundImageUrl?: string;
}

export interface ServicesPageServiceItemsImageSection {
  imageUrl: string;
  title: string;
  description: string;
  ctaText?: string;
  ctaLink?: string;
}

export interface ServicesPageSupportedBrandsSection {
  title: string;
  backgroundImageUrl?: string;
}

export interface ServicesPageClosingCta {
  title: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  backgroundImageUrl?: string;
}

export interface ServicesPageContent {
  header: { title: string; subtitle: string };
  serviceItems: any[];
  supportedBrands: any[];
  supportedBrandsSection: { title: string };
  serviceItemsSection: { title: string };
  closingCta: {
    title: string;
    description: string;
    ctaText?: string;
    ctaLink?: string;
  };
  id: string;
  //header: PageHeader;                            replaced with avobe.
  //serviceItems: ServiceItemDetail[];             replaced with avobe.
  //serviceItemsSection: ServicesPageServiceItemsSection;        replaced with avove.
  serviceItemsImageSection?: ServicesPageServiceItemsImageSection;
  //supportedBrandsSection: ServicesPageSupportedBrandsSection;       replaced with avobe.
  //supportedBrands: BrandItem[];                          replaced with avobe.
  //closingCta: ServicesPageClosingCta;                    replaced with avobe.
  headerBackgroundImageUrl?: string;
  headerBackgroundVideoUrl?: string;
}

export interface BenefitItemDetail {
  id: string;
  iconIdentifier: string;
  title: string;
  description: string;
  order: number;
}

export interface WhyChooseUsPageBenefitItemsSection {
  title: string;
  backgroundImageUrl?: string;
}

export interface WhyChooseUsPageClosingCta {
  title: string;
  description: string;
  cta1Text: string;
  cta1Link: string;
  cta2Text?: string;
  cta2Link?: string;
  backgroundImageUrl?: string;
}

export interface WhyChooseUsPageContent {
  header: { title: string; subtitle: string };
  benefitItems: any[];
  benefitItemsSection: { title: string };
  closingCta: {
    title: string;
    description: string;
    cta1Text?: string;
    cta1Link?: string;
  };
  id: string;
  //header: PageHeader;                       replaced with avobe.
  //benefitItems: BenefitItemDetail[];               replaced with avobe.
  //benefitItemsSection: WhyChooseUsPageBenefitItemsSection;     replaced with avobe.
  //closingCta: WhyChooseUsPageClosingCta;                        replaced with avobe.
  headerBackgroundImageUrl?: string;
  headerBackgroundVideoUrl?: string;
}

export interface ContactInfo {
  address: string;
  phones: string[];
  email: string;
  hours: string;
  whatsapp?: string;
  messenger?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  xUrl?: string;
  tiktokUrl?: string;
  threadsUrl?: string;
  youtubeUrl?: string;
  linkedinUrl?: string;
  phoneIcon?: string;
  emailIcon?: string;
  whatsappIcon?: string;
  messengerIcon?: string;
}
export interface ContactLocationInfo {
  mapEmbedUrl?: string;
  mapPlaceholderText: string;
  accessibilityInfo: string;
}

export interface ContactPageFormSection {
  title: string;
  backgroundImageUrl?: string;
}
export interface ContactPageDetailsSection {
  title: string;
  backgroundImageUrl?: string;
}

export interface ContactPageContent {
  header: { title: string; subtitle: string };
  contactInfo: ContactInfo;
  locationInfo: { mapPlaceholderText: string; accessibilityInfo: string };
  formSection: { title: string };
  detailsSection: { title: string };
  id: string;
  //header: PageHeader;                   replaced with avobe.
  //formSection: ContactPageFormSection;        replaced with avobe.
  //detailsSection: ContactPageDetailsSection;        replaced with avobe.
  //contactInfo: ContactInfo;                      replaced with avobe.
  // locationInfo: ContactLocationInfo;        replaced with avobe.
  headerBackgroundImageUrl?: string;
  headerBackgroundVideoUrl?: string;
}

export interface FAQPageFaqListSection {
  title: string;
  backgroundImageUrl?: string;
}

export interface FAQPageGeminiSection {
  title: string;
  backgroundImageUrl?: string;
}

export interface FAQPageContent {
  id: string;
  title: string; // Added to match database
  body: string; // Added to match database
  header: PageHeader;
  faqListSection: FAQPageFaqListSection;
  geminiSection?: FAQPageGeminiSection;
}

export enum ActivityActionType {
  USER_LOGIN = "USER_LOGIN",
  USER_LOGOUT = "USER_LOGOUT",
  USER_REGISTER = "USER_REGISTER",
  USER_PROFILE_UPDATE = "USER_PROFILE_UPDATE",
  USER_PREFERENCES_UPDATE = "USER_PREFERENCES_UPDATE",
  USER_PASSWORD_CHANGE = "USER_PASSWORD_CHANGE",
  USER_SOCIAL_LOGIN = "USER_SOCIAL_LOGIN",
  REPAIR_REQUEST_CREATE = "REPAIR_REQUEST_CREATE",
  REPAIR_STATUS_UPDATE = "REPAIR_STATUS_UPDATE",
  REPAIR_VISIBILITY_TOGGLE = "REPAIR_VISIBILITY_TOGGLE",
  REPAIR_REQUEST_DELETE = "REPAIR_REQUEST_DELETE",
  HERO_SLIDE_CREATE = "HERO_SLIDE_CREATE",
  HERO_SLIDE_UPDATE = "HERO_SLIDE_UPDATE",
  HERO_SLIDE_DELETE = "HERO_SLIDE_DELETE",
  BLOG_POST_CREATE = "BLOG_POST_CREATE",
  BLOG_POST_UPDATE = "BLOG_POST_UPDATE",
  BLOG_POST_DELETE = "BLOG_POST_DELETE",
  BLOG_COMMENT_CREATE = "BLOG_COMMENT_CREATE",
  BLOG_COMMENT_APPROVE = "BLOG_COMMENT_APPROVE",
  BLOG_COMMENT_REPLY = "BLOG_COMMENT_REPLY",
  BLOG_COMMENT_DELETE = "BLOG_COMMENT_DELETE",
  FAQ_ITEM_CREATE = "FAQ_ITEM_CREATE",
  FAQ_ITEM_UPDATE = "FAQ_ITEM_UPDATE",
  FAQ_ITEM_DELETE = "FAQ_ITEM_DELETE",
  PAGE_CONTENT_UPDATE = "PAGE_CONTENT_UPDATE",
  POLICY_CONTENT_UPDATE = "POLICY_CONTENT_UPDATE",
  CAREERS_PAGE_INFO_UPDATE = "CAREERS_PAGE_INFO_UPDATE",
  JOB_OPENING_CREATE = "JOB_OPENING_CREATE",
  JOB_OPENING_UPDATE = "JOB_OPENING_UPDATE",
  JOB_OPENING_DELETE = "JOB_OPENING_DELETE",
  USER_CREATE_BY_ADMIN = "USER_CREATE_BY_ADMIN",
  USER_UPDATE_BY_ADMIN = "USER_UPDATE_BY_ADMIN",
  USER_DELETE_BY_ADMIN = "USER_DELETE_BY_ADMIN",
  GEMINI_QUERY = "GEMINI_QUERY",
  NOTIFICATION_READ = "NOTIFICATION_READ",
  ALL_NOTIFICATIONS_READ = "ALL_NOTIFICATIONS_READ",
  APP_SETTINGS_UPDATE = "APP_SETTINGS_UPDATE",
  NEWSLETTER_SUBSCRIBE = "NEWSLETTER_SUBSCRIBE",
  EMAIL_CAMPAIGN_SEND = "EMAIL_CAMPAIGN_SEND",
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userEmail: string;
  action: string;
  //userEmail?: string;                      replaced with avobe.
  //actionType: ActivityActionType;          replaced with avobe.
  description: string;
  targetId?: string;
  details?: Record<string, any>;
}

export interface BlogComment {
  authorId: string;
  createdAt: string;
  id: string;
  postId: string;
  userId?: string;
  //authorName: string;        replaced with avobe
  authorEmailOrPhone?: string;
  authorProfilePicUrl?: string;
  content: string;
  timestamp: string; // ISO string
  isApproved: boolean;
  adminReply?: string;
  replyTimestamp?: string;
}

export enum NotificationTargetUser {
  ALL = "all",
  ADMIN_ONLY = "admin_only",
}

export enum NotificationType {
  REPAIR_SUBMITTED = "REPAIR_SUBMITTED",
  REPAIR_STATUS_CHANGED = "REPAIR_STATUS_CHANGED",
  QUOTE_CREATED = "QUOTE_CREATED",
  QUOTE_APPROVED = "QUOTE_APPROVED",
  QUOTE_DECLINED = "QUOTE_DECLINED",
  PICKUP_SCHEDULED = "PICKUP_SCHEDULED",
  DELIVERY_SCHEDULED = "DELIVERY_SCHEDULED",
  WARRANTY_CLAIM_SUBMITTED = "WARRANTY_CLAIM_SUBMITTED",
  WARRANTY_CLAIM_UPDATED = "WARRANTY_CLAIM_UPDATED",
  NEW_BLOG_POST = "NEW_BLOG_POST",
  REPAIR_STATUS_UPDATE = "REPAIR_STATUS_UPDATE",
  NEW_GUEST_REPAIR_REQUEST_ADMIN = "NEW_GUEST_REPAIR_REQUEST_ADMIN",
  NEW_COMMENT_FOR_APPROVAL = "NEW_COMMENT_FOR_APPROVAL",
  COMMENT_APPROVED = "COMMENT_APPROVED",
  ADMIN_REPLIED_TO_COMMENT = "ADMIN_REPLIED_TO_COMMENT",
  GENERIC_USER_INFO = "GENERIC_USER_INFO",
  GENERIC_ADMIN_ALERT = "GENERIC_ADMIN_ALERT",
}

export interface AppNotification {
  id: string;
  userId?: string;
  type: NotificationType | string;
  title: string;
  message: string;
  titleKey?: string;
  messageKey?: Record<string, any>;
  messageParams?: Record<string, any>;
  link?: string | null;
  timestamp: string;
  createdAt?: string;
  isRead: boolean;
  metadata?: Record<string, any> | null;
  targetUserIds?: (string | NotificationTargetUser)[];
  actorUserId?: string;
}

export interface SimplePolicyContent {
  id: string;
  pageTitle: string;
  content: string;
  lastUpdated: string;
}

export interface CareersPageInfo {
  pageTitle: string;
  introductionText: string;
  whyWorkWithUsSectionTitle: string;
  whyWorkWithUsContent: string;
  lastUpdated: string;
  //pageTitle: string;
  //introductionText: string;
  //whyWorkWithUsSectionTitle: string;
  //whyWorkWithUsContent: string;
  //lastUpdated: string;
}

export interface WorksPageContent {
  header: {
    title: string;
    subtitle: string;
  };
  labels?: {
    badge?: string;
    emptyState?: string;
  };
}

export enum JobType {
  FullTime = "FullTime",
  PartTime = "PartTime",
  Internship = "Internship",
  Contract = "Contract",
  Apprenticeship = "Apprenticeship",
}

export interface JobOpening {
  id: string;
  title: string;
  description: string;
  location: string;
  type: JobType;
  summary: string;
  responsibilities: string[];
  qualifications: string[];
  postedDate: string;
  isActive: boolean;
}

export interface AppSettings {
  theme: "light" | "dark" | "system";
  reduceMotion: boolean;
  fontSize: "sm" | "md" | "lg";
  customThemeColors: {
    primary: string;
    background: string;
    text: string;
  } | null;
}

export type ReviewTarget = "repair" | "general" | "product";

export interface Review {
  id: string;
  content: string;
  targetId: string; // ID of the product or repair request, or a general category like "website"
  targetType: ReviewTarget;
  userId: string;
  //authorName: string;      replaced with below.
  authorId: string;
  authorEmail?: string;
  rating: number; // 1-5
  title?: string;
  comment?: string;
  subject?: string;
  timestamp: string; // ISO string
  isApproved?: boolean;
}

export interface NewsletterSubscription {
  id: string;
  email: string;
  createdAt: string; // ISO string
  isActive: boolean;
}

export enum CampaignStatus {
  Draft = "Draft",
  Sent = "Sent",
}

export interface EmailCampaign {
  id: string;
  subject: string;
  body: string;
  status: CampaignStatus;
  sentAt?: string; // ISO string
  createdAt: string; // ISO string
  recipientCount: number;
}

export enum ProductCategory {
  TV = "TV",
  Accessory = "Accessory",
  Part = "Part",
  Other = "Other",
}
export enum ProductCondition {
  New = "New",
  UsedLikeNew = "UsedLikeNew",
  UsedGood = "UsedGood",
  ForParts = "ForParts",
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  imageUrls: string[];
  isPublished: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}
