import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAILS,
  auth,
  db,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
  testConnection,
} from './firebase';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_FAQS,
  INITIAL_GALLERY_ITEMS,
  INITIAL_SAMPLE_PRODUCTS,
  INITIAL_SERVICES,
} from './seedData';
import type {
  FaqItem,
  GalleryItem,
  PageRoute,
  Product,
  ReviewItem,
  ServiceItem,
  SiteSettings,
  ToastMessage,
} from '../types';

interface AppContextValue {
  // Navigation
  route: PageRoute;
  selectedProductId: string | null;
  navigate: (route: PageRoute, productId?: string | null) => void;

  // Auth
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isOwner: boolean;
  refreshAdminStatus: (targetUser?: User | null) => Promise<boolean>;

  // Public Data
  settings: SiteSettings;
  products: Product[];
  services: ServiceItem[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  approvedReviews: ReviewItem[];
  usingSampleFallback: {
    products: boolean;
    services: boolean;
    gallery: boolean;
    faqs: boolean;
  };
  loading: boolean;
  refreshPublicData: () => Promise<void>;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (tone: ToastMessage['tone'], text: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const VALID_ROUTES: PageRoute[] = [
  'home',
  'collections',
  'product',
  'about',
  'services',
  'gallery',
  'reviews',
  'faq',
  'track-order',
  'contact',
  'admin',
];

function parseHashRoute(): { route: PageRoute; productId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home', productId: null };
  const [segment, param] = raw.split('/');
  if (segment === 'product' && param) {
    return { route: 'product', productId: decodeURIComponent(param) };
  }
  if (VALID_ROUTES.includes(segment as PageRoute)) {
    return { route: segment as PageRoute, productId: null };
  }
  return { route: 'home', productId: null };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialRoute = useMemo(() => parseHashRoute(), []);
  const [route, setRoute] = useState<PageRoute>(initialRoute.route);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initialRoute.productId);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>(INITIAL_SAMPLE_PRODUCTS as Product[]);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES as ServiceItem[]);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY_ITEMS as GalleryItem[]);
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS as FaqItem[]);
  const [approvedReviews, setApprovedReviews] = useState<ReviewItem[]>([]);
  const [usingSampleFallback, setUsingSampleFallback] = useState({
    products: true,
    services: true,
    gallery: true,
    faqs: true,
  });
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((tone: ToastMessage['tone'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, tone, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((nextRoute: PageRoute, productId: string | null = null) => {
    setRoute(nextRoute);
    setSelectedProductId(productId);
    const hash =
      nextRoute === 'home'
        ? '#/'
        : nextRoute === 'product' && productId
          ? `#/product/${encodeURIComponent(productId)}`
          : `#/${nextRoute}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      setSelectedProductId(parsed.productId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const refreshAdminStatus = useCallback(async (targetUser?: User | null): Promise<boolean> => {
    const activeUser = targetUser !== undefined ? targetUser : auth.currentUser;
    if (!activeUser) {
      setIsOwner(false);
      setIsAdmin(false);
      return false;
    }

    const emailMatch = Boolean(
      activeUser.emailVerified &&
      activeUser.email &&
      ADMIN_EMAILS.includes(activeUser.email.toLowerCase() as (typeof ADMIN_EMAILS)[number])
    );

    if (emailMatch) {
      setIsOwner(true);
      setIsAdmin(true);
      return true;
    }

    setIsOwner(false);
    // Secondary check: /admins/{uid} (granted by owner or single-use OTP redemption)
    try {
      const adminSnap = await getDoc(doc(db, 'admins', activeUser.uid));
      const allowed = adminSnap.exists();
      setIsAdmin(allowed);
      return allowed;
    } catch {
      setIsAdmin(false);
      return false;
    }
  }, []);

  // Auth listener & admin verification
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await refreshAdminStatus(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, [refreshAdminStatus]);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        settingsRes,
        productsRes,
        servicesRes,
        galleryRes,
        faqsRes,
        reviewsRes,
      ] = await Promise.allSettled([
        getDoc(doc(db, 'siteSettings', 'main')),
        getDocs(
          query(
            collection(db, 'products'),
            where('status', 'in', ['In Stock', 'Low Stock', 'Made to Order']),
            limit(60)
          )
        ),
        getDocs(query(collection(db, 'services'), limit(30))),
        getDocs(query(collection(db, 'gallery'), limit(60))),
        getDocs(query(collection(db, 'faqs'), limit(40))),
        getDocs(
          query(collection(db, 'reviews'), where('status', '==', 'approved'), limit(40))
        ),
      ]);

      const nextSettings: SiteSettings =
        settingsRes.status === 'fulfilled' && settingsRes.value.exists()
          ? { ...DEFAULT_SITE_SETTINGS, ...(settingsRes.value.data() as Partial<SiteSettings>) }
          : DEFAULT_SITE_SETTINGS;
      if (settingsRes.status === 'fulfilled') {
        setSettings(nextSettings);
      }

      if (productsRes.status === 'fulfilled') {
        const loadedProducts = productsRes.value.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() ?? 0;
            const tb = b.createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          });
        if (loadedProducts.length > 0 || nextSettings.seededInitialCatalog) {
          setProducts(loadedProducts);
          setUsingSampleFallback((prev) => ({ ...prev, products: false }));
        } else {
          setProducts(INITIAL_SAMPLE_PRODUCTS as Product[]);
          setUsingSampleFallback((prev) => ({ ...prev, products: true }));
        }
      } else {
        console.error('Products load error:', productsRes.reason);
        if (isQuotaExceededError(productsRes.reason)) {
          pushToast('error', 'Daily database read quota reached. Please try again after reset.');
        }
      }

      if (servicesRes.status === 'fulfilled') {
        const loadedServices = servicesRes.value.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        if (loadedServices.length > 0 || nextSettings.seededInitialCatalog) {
          setServices(loadedServices);
          setUsingSampleFallback((prev) => ({ ...prev, services: false }));
        } else {
          setServices(INITIAL_SERVICES as ServiceItem[]);
          setUsingSampleFallback((prev) => ({ ...prev, services: true }));
        }
      } else {
        console.error('Services load error:', servicesRes.reason);
      }

      if (galleryRes.status === 'fulfilled') {
        const loadedGallery = galleryRes.value.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        if (loadedGallery.length > 0 || nextSettings.seededInitialCatalog) {
          setGallery(loadedGallery);
          setUsingSampleFallback((prev) => ({ ...prev, gallery: false }));
        } else {
          setGallery(INITIAL_GALLERY_ITEMS as GalleryItem[]);
          setUsingSampleFallback((prev) => ({ ...prev, gallery: true }));
        }
      } else {
        console.error('Gallery load error:', galleryRes.reason);
      }

      if (faqsRes.status === 'fulfilled') {
        const loadedFaqs = faqsRes.value.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        if (loadedFaqs.length > 0 || nextSettings.seededInitialCatalog) {
          setFaqs(loadedFaqs);
          setUsingSampleFallback((prev) => ({ ...prev, faqs: false }));
        } else {
          setFaqs(INITIAL_FAQS as FaqItem[]);
          setUsingSampleFallback((prev) => ({ ...prev, faqs: true }));
        }
      } else {
        console.error('FAQs load error:', faqsRes.reason);
      }

      if (reviewsRes.status === 'fulfilled') {
        const loadedReviews = reviewsRes.value.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewItem, 'id'>) }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() ?? 0;
            const tb = b.createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          });
        setApprovedReviews(loadedReviews);
      } else {
        console.error('Reviews load error:', reviewsRes.reason);
      }
    } catch (error) {
      if (isQuotaExceededError(error)) {
        pushToast('error', 'Daily database read quota reached. Please try again after reset.');
      } else {
        console.error('Public data load warning:', error);
        try {
          handleFirestoreError(error, OperationType.LIST, 'public-storefront');
        } catch {
          // Logged with full context; gracefully keep storefront defaults visible.
        }
      }
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  // Dynamic SEO sync from Admin settings
  useEffect(() => {
    const title = settings.seoTitle?.trim() || `${settings.brandName} – Luxury Gold Jewellery`;
    const desc =
      settings.seoDescription?.trim() ||
      'Handcrafted traditional, bridal, and modern gold jewellery in Coimbatore.';
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);
  }, [settings.seoTitle, settings.seoDescription, settings.brandName]);

  const value: AppContextValue = {
    route,
    selectedProductId,
    navigate,
    authReady,
    user,
    isAdmin,
    isOwner,
    refreshAdminStatus,
    settings,
    products,
    services,
    gallery,
    faqs,
    approvedReviews,
    usingSampleFallback,
    loading,
    refreshPublicData,
    toasts,
    pushToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
