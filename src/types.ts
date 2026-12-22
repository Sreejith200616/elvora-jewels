import type { Timestamp } from 'firebase/firestore';

export type PageRoute =
  | 'home'
  | 'collections'
  | 'product'
  | 'about'
  | 'services'
  | 'gallery'
  | 'reviews'
  | 'faq'
  | 'track-order'
  | 'contact'
  | 'admin';

export const PRODUCT_CATEGORIES = [
  'Necklaces',
  'Chains',
  'Rings',
  'Bangles',
  'Bracelets',
  'Earrings',
  'Pendants',
  'Mangalsutras',
  'Bridal',
  'Traditional',
] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PURITY_OPTIONS = ['22K Gold', '18K Gold', '24K Gold Coin'] as const;
export type GoldPurity = (typeof PURITY_OPTIONS)[number];

export const PRODUCT_STATUSES = ['In Stock', 'Low Stock', 'Made to Order', 'Hidden'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const GALLERY_CATEGORIES = [
  'Bridal',
  'Necklaces',
  'Bangles',
  'Earrings',
  'Rings',
  'Craftsmanship',
  'Showroom',
] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const ORDER_STAGES = [
  'Received',
  'Designing',
  'Crafting',
  'Quality Check',
  'Ready',
  'Delivered',
] as const;
export type OrderStage = (typeof ORDER_STAGES)[number];

export const ENQUIRY_STATUSES = ['New', 'Contacted', 'Quoted', 'Closed'] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const APPOINTMENT_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface SiteSettings {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  logoUrl: string;
  announcementEnabled: boolean;
  announcementText: string;
  aboutTitle: string;
  aboutStory: string;
  craftPromise: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  streetAddress: string;
  mapsEmbedUrl: string;
  businessHours: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  seoTitle: string;
  seoDescription: string;
  seededInitialCatalog: boolean;
  updatedAt?: Timestamp | null;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  sku: string;
  purity: GoldPurity;
  weightGrams: number;
  sizes: string[];
  stockQty: number;
  lowStockThreshold: number;
  status: ProductStatus;
  featured: boolean;
  description: string;
  craftNote: string;
  imageUrl: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  emoji: string;
  highlight: string;
  sortOrder: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption: string;
  sortOrder: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  ornamentType: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface EnquiryItem {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  productId: string;
  productName: string;
  selectedVariant: string;
  message: string;
  status: EnquiryStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AppointmentItem {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  preferredDate: string;
  timeSlot: string;
  interest: string;
  notes: string;
  status: AppointmentStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface OrderTrack {
  id: string;
  refCode: string;
  customerLabel: string;
  itemSummary: string;
  stage: OrderStage;
  expectedDate: string;
  publicNote: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'owner' | 'admin';
  label?: string;
  inviteHash?: string;
  createdAt?: Timestamp | null;
}

export interface AdminInvite {
  id: string;
  maskedCode: string;
  label: string;
  targetEmail: string;
  expiresAt?: Timestamp | null;
  used: boolean;
  revoked: boolean;
  usedByUid: string;
  usedByEmail: string;
  createdAt?: Timestamp | null;
  usedAt?: Timestamp | null;
}

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
}

export const FIELD_LIMITS = {
  brandName: 80,
  tagline: 160,
  heroHeadline: 140,
  heroSubheadline: 400,
  announcementText: 180,
  aboutTitle: 140,
  aboutStory: 2000,
  craftPromise: 1200,
  phone: 25,
  whatsapp: 25,
  email: 120,
  city: 80,
  streetAddress: 300,
  mapsEmbedUrl: 600,
  businessHours: 160,
  socialUrl: 300,
  seoTitle: 80,
  seoDescription: 200,
  productName: 120,
  sku: 40,
  productDesc: 2000,
  craftNote: 300,
  imageUrl: 100000,
  sizeLabel: 40,
  maxSizes: 12,
  serviceTitle: 100,
  serviceSummary: 600,
  serviceHighlight: 160,
  galleryTitle: 100,
  galleryCaption: 400,
  faqQuestion: 240,
  faqAnswer: 1200,
  customerName: 80,
  ornamentType: 80,
  reviewComment: 1000,
  enquiryMessage: 1500,
  appointmentNotes: 800,
  refCode: 32,
  customerLabel: 60,
  itemSummary: 200,
  publicNote: 400,
  adminLabel: 80,
} as const;
