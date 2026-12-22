import React, { useCallback, useEffect, useState } from 'react';
import { collection, doc, getDocs, limit, query, serverTimestamp, writeBatch } from 'firebase/firestore';
import { useApp } from '../lib/store';
import {
  ADMIN_EMAILS,
  db,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../lib/firebase';
import { hashOtpCode, isValidOtpFormat } from '../lib/otp';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_FAQS,
  INITIAL_GALLERY_ITEMS,
  INITIAL_SAMPLE_PRODUCTS,
  INITIAL_SERVICES,
  OFFICIAL_LOGO_URL,
} from '../lib/seedData';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import {
  AdminFaqsTab,
  AdminGalleryTab,
  AdminServicesTab,
} from '../components/admin/AdminContentTabs';
import {
  AdminAppointmentsTab,
  AdminEnquiriesTab,
  AdminOrdersTab,
  AdminReviewsTab,
} from '../components/admin/AdminInboxTabs';
import { AdminGuideTab, AdminSettingsTab } from '../components/admin/AdminSettingsAndGuide';
import { AdminAccessTab } from '../components/admin/AdminAccessTab';
import { SafeImage } from '../components/Common';
import type {
  AdminInvite,
  AdminUser,
  AppointmentItem,
  EnquiryItem,
  FaqItem,
  GalleryItem,
  OrderTrack,
  Product,
  ReviewItem,
  ServiceItem,
} from '../types';

type AdminTab =
  | 'overview'
  | 'settings'
  | 'products'
  | 'content'
  | 'gallery'
  | 'enquiries'
  | 'appointments'
  | 'orders'
  | 'reviews'
  | 'access'
  | 'guide';

const BASE_TABS: { id: AdminTab; label: string; emoji: string; ownerOnly?: boolean }[] = [
  { id: 'overview', label: 'Overview', emoji: '📊' },
  { id: 'products', label: 'Products', emoji: '💍' },
  { id: 'settings', label: 'Site & Contact', emoji: '⚙️' },
  { id: 'enquiries', label: 'Enquiries', emoji: '💬' },
  { id: 'appointments', label: 'Appointments', emoji: '📅' },
  { id: 'orders', label: 'Order Tracker', emoji: '📦' },
  { id: 'reviews', label: 'Reviews', emoji: '⭐' },
  { id: 'content', label: 'Services & FAQ', emoji: '✨' },
  { id: 'gallery', label: 'Gallery', emoji: '🖼️' },
  { id: 'access', label: 'Access & OTP', emoji: '🔐', ownerOnly: true },
  { id: 'guide', label: 'Owner Guide', emoji: '📘' },
];

export function AdminPage() {
  const { authReady, user, isAdmin, isOwner, refreshAdminStatus, settings, refreshPublicData, pushToast, navigate } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [authBusy, setAuthBusy] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  // OTP claim state for invited guests
  const [otpInput, setOtpInput] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpFailCount, setOtpFailCount] = useState(0);
  const [otpCooldownUntil, setOtpCooldownUntil] = useState(0);

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allServices, setAllServices] = useState<ServiceItem[]>([]);
  const [allGallery, setAllGallery] = useState<GalleryItem[]>([]);
  const [allFaqs, setAllFaqs] = useState<FaqItem[]>([]);
  const [allReviews, setAllReviews] = useState<ReviewItem[]>([]);
  const [allEnquiries, setAllEnquiries] = useState<EnquiryItem[]>([]);
  const [allAppointments, setAllAppointments] = useState<AppointmentItem[]>([]);
  const [allOrders, setAllOrders] = useState<OrderTrack[]>([]);
  const [allInvites, setAllInvites] = useState<AdminInvite[]>([]);
  const [allAdmins, setAllAdmins] = useState<AdminUser[]>([]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdmin(true);
    try {
      const baseQueries = Promise.all([
        getDocs(queryLimit('products', 100)),
        getDocs(queryLimit('services', 50)),
        getDocs(queryLimit('gallery', 80)),
        getDocs(queryLimit('faqs', 50)),
        getDocs(queryLimit('reviews', 80)),
        getDocs(queryLimit('enquiries', 100)),
        getDocs(queryLimit('appointments', 100)),
        getDocs(queryLimit('orderTracks', 100)),
      ]);
      const ownerQueries = isOwner
        ? Promise.all([
            getDocs(queryLimit('adminInvites', 50)),
            getDocs(queryLimit('admins', 50)),
          ])
        : Promise.resolve(null);

      const [[pSnap, sSnap, gSnap, fSnap, rSnap, eSnap, aSnap, oSnap], ownerRes] =
        await Promise.all([baseQueries, ownerQueries]);

      setAllProducts(pSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
      setAllServices(
        sSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      );
      setAllGallery(
        gSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      );
      setAllFaqs(
        fSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      );
      setAllReviews(
        rSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewItem, 'id'>) }))
          .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      );
      setAllEnquiries(
        eSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryItem, 'id'>) }))
          .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      );
      setAllAppointments(
        aSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<AppointmentItem, 'id'>) }))
          .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      );
      setAllOrders(
        oSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<OrderTrack, 'id'>) }))
          .sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0))
      );
      if (ownerRes) {
        const [invSnap, admSnap] = ownerRes;
        setAllInvites(
          invSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<AdminInvite, 'id'>) }))
            .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
        );
        setAllAdmins(
          admSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUser, 'id'>) }))
            .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
        );
      } else {
        setAllInvites([]);
        setAllAdmins([]);
      }
    } catch (error) {
      if (isQuotaExceededError(error)) {
        pushToast('error', 'Daily database read quota reached.');
      } else {
        pushToast('error', 'Could not load admin records.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
        } catch {
          // logged
        }
      }
    } finally {
      setLoadingAdmin(false);
    }
  }, [isAdmin, isOwner, pushToast]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const handleChanged = async () => {
    await Promise.all([loadAdminData(), refreshPublicData()]);
  };

  const handleSeedInitial = async () => {
    if (settings.seededInitialCatalog) {
      pushToast('info', 'Sample catalogue was already initialized.');
      return;
    }
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      const now = serverTimestamp();

      batch.set(doc(db, 'siteSettings', 'main'), {
        ...DEFAULT_SITE_SETTINGS,
        seededInitialCatalog: true,
        updatedAt: now,
      });

      INITIAL_SAMPLE_PRODUCTS.forEach((p) => {
        const { id, ...rest } = p;
        batch.set(doc(db, 'products', id), { ...rest, createdAt: now, updatedAt: now });
      });

      INITIAL_SERVICES.forEach((s) => {
        const { id, ...rest } = s;
        batch.set(doc(db, 'services', id), { ...rest, createdAt: now, updatedAt: now });
      });

      INITIAL_FAQS.forEach((f) => {
        const { id, ...rest } = f;
        batch.set(doc(db, 'faqs', id), { ...rest, createdAt: now, updatedAt: now });
      });

      INITIAL_GALLERY_ITEMS.forEach((g) => {
        const { id, ...rest } = g;
        batch.set(doc(db, 'gallery', id), { ...rest, createdAt: now, updatedAt: now });
      });

      await batch.commit();
      pushToast('success', 'Sample jewellery catalogue, services, gallery, and FAQs are now live in Firestore!');
      await handleChanged();
    } catch (error) {
      pushToast('error', 'Could not initialize sample data.');
      try {
        handleFirestoreError(error, OperationType.WRITE, 'seed-initial');
      } catch {
        // logged
      }
    } finally {
      setSeeding(false);
    }
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      pushToast('error', 'Sign-in cancelled or blocked. Please allow Google popup sign-in.');
      console.error(err);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRedeemOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email || !user.emailVerified) {
      setOtpError('Please sign in with a verified Google account first.');
      return;
    }
    const now = Date.now();
    if (now < otpCooldownUntil) {
      const waitSec = Math.ceil((otpCooldownUntil - now) / 1000);
      setOtpError(`Please wait ${waitSec}s before trying another OTP code.`);
      return;
    }
    if (!isValidOtpFormat(otpInput)) {
      setOtpError('Enter the 8-character OTP code given by the owner (e.g., XXXX-XXXX).');
      return;
    }

    setOtpBusy(true);
    setOtpError(null);
    try {
      const inviteHash = await hashOtpCode(otpInput);
      const lowerEmail = user.email.toLowerCase();
      const batch = writeBatch(db);
      const nowServer = serverTimestamp();

      batch.set(doc(db, 'admins', user.uid), {
        email: lowerEmail,
        role: 'admin',
        label: '',
        inviteHash,
        createdAt: nowServer,
      });
      batch.update(doc(db, 'adminInvites', inviteHash), {
        used: true,
        usedByUid: user.uid,
        usedByEmail: lowerEmail,
        usedAt: nowServer,
      });

      await batch.commit();
      setOtpInput('');
      setOtpFailCount(0);
      pushToast('success', 'OTP verified! Admin access unlocked.');
      await refreshAdminStatus(user);
    } catch {
      const nextFails = otpFailCount + 1;
      setOtpFailCount(nextFails);
      if (nextFails >= 3) {
        setOtpCooldownUntil(Date.now() + 10000);
      }
      setOtpError(
        'Invalid, expired, revoked, or already-used OTP code. Please check with the ELVORA JEWELS owner.'
      );
    } finally {
      setOtpBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] bg-[#0B0A08] flex items-center justify-center text-sm text-[#B4A994]">
        Checking owner session...
      </div>
    );
  }

  // Auth Gate
  if (!user || !isAdmin) {
    return (
      <div className="min-h-[75vh] bg-[#0B0A08] flex items-center justify-center p-6 animate-fade-in">
        <div className="max-w-md w-full bg-[#151310] border border-[#2A251C] p-8 text-center space-y-5">
          <SafeImage
            src={settings.logoUrl || OFFICIAL_LOGO_URL}
            alt={settings.brandName}
            className="h-16 w-16 mx-auto object-contain"
          />
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#C9A44C] mb-1">
              Private Access
            </p>
            <h1 className="font-display text-2xl text-[#F5EFE2]">Owner Admin Studio</h1>
            <p className="text-xs text-[#B4A994] mt-2 leading-relaxed">
              Sign in with Google. The owner enters directly; invited guests verify with a one-time OTP from the owner.
            </p>
          </div>

          {user && !isAdmin && (
            <form
              onSubmit={handleRedeemOtp}
              className="bg-[#0B0A08] border border-[#2A251C] p-4 text-left space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#B4A994] truncate">
                  Signed in as <strong className="text-[#F5EFE2]">{user.email}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => signOutAdmin()}
                  className="underline text-[#DFC378] shrink-0 cursor-pointer"
                >
                  Switch
                </button>
              </div>
              <div>
                <label className="block text-xs text-[#DFC378] mb-1">
                  🔑 Enter One-Time Access OTP
                </label>
                <input
                  type="text"
                  autoComplete="one-time-code"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.toUpperCase())}
                  placeholder="XXXX-XXXX"
                  maxLength={12}
                  className="w-full bg-[#151310] border border-[#2A251C] px-3 py-2.5 text-center font-mono text-base tracking-[0.2em] text-[#F5EFE2] uppercase focus:border-[#C9A44C] focus:outline-none"
                />
              </div>
              {otpError && (
                <p className="text-xs text-[#E88D8D] leading-relaxed">{otpError}</p>
              )}
              <button
                type="submit"
                disabled={otpBusy}
                className="w-full py-2.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#DFC378] transition-colors cursor-pointer disabled:opacity-50"
              >
                {otpBusy ? 'Verifying OTP...' : '✅ Verify OTP & Unlock Admin'}
              </button>
            </form>
          )}

          {!user && (
            <button
              type="button"
              disabled={authBusy}
              onClick={handleSignIn}
              className="w-full py-3 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors cursor-pointer disabled:opacity-50"
            >
              {authBusy ? 'Signing In...' : '🔐 Sign in with Google'}
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-xs text-[#B4A994] hover:text-[#DFC378] cursor-pointer"
          >
            ← Return to Public Website
          </button>
        </div>
      </div>
    );
  }

  const lowStockCount = allProducts.filter(
    (p) => p.stockQty <= p.lowStockThreshold && p.status !== 'Made to Order'
  ).length;
  const newEnquiriesCount = allEnquiries.filter((e) => e.status === 'New').length;
  const pendingAppCount = allAppointments.filter((a) => a.status === 'Pending').length;
  const pendingReviewCount = allReviews.filter((r) => r.status === 'pending').length;
  const activeOrdersCount = allOrders.filter((o) => o.stage !== 'Delivered').length;

  return (
    <div className="min-h-[80vh] bg-[#0B0A08] py-8 sm:py-10 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Admin Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A251C] pb-5">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#C9A44C]">
              Owner Management Studio
            </p>
            <h1 className="font-display text-3xl text-[#F5EFE2]">ELVORA JEWELS Admin</h1>
            <p className="text-xs text-[#9E9585] mt-1">Signed in as {user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-4 py-2 border border-[#2A251C] text-xs text-[#F5EFE2] hover:border-[#C9A44C] cursor-pointer"
            >
              🌐 View Live Site
            </button>
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="px-4 py-2 border border-[#2A251C] text-xs text-[#B4A994] hover:text-[#F5EFE2] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {BASE_TABS.filter((t) => !t.ownerOnly || isOwner).map((t) => {
            const badge =
              t.id === 'enquiries' && newEnquiriesCount > 0
                ? newEnquiriesCount
                : t.id === 'appointments' && pendingAppCount > 0
                  ? pendingAppCount
                  : t.id === 'reviews' && pendingReviewCount > 0
                    ? pendingReviewCount
                    : t.id === 'products' && lowStockCount > 0
                      ? lowStockCount
                      : 0;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 text-xs whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#C9A44C] text-[#0B0A08] border-[#C9A44C] font-semibold'
                    : 'bg-[#151310] text-[#B4A994] border-[#2A251C] hover:border-[#C9A44C]/60 hover:text-[#F5EFE2]'
                }`}
              >
                <span className="mr-1.5" aria-hidden="true">{t.emoji}</span>
                <span>{t.label}</span>
                {badge > 0 && <span className="ml-1.5 tabular-nums">({badge})</span>}
              </button>
            );
          })}
        </div>

        {loadingAdmin && (
          <p className="text-xs text-[#B4A994]">Refreshing live database records...</p>
        )}

        {/* Active Tab View */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {!settings.seededInitialCatalog && (
              <div className="bg-[#1A1610] border border-[#C9A44C] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl text-[#DFC378]">One-Click Initial Setup</h2>
                  <p className="text-xs text-[#D7CEBC] mt-1 max-w-2xl leading-relaxed">
                    Save the 6 sample gold jewellery pieces, 5 services, 6 gallery items, 6 FAQs, and default ELVORA JEWELS settings into Firestore so you can edit or delete them freely anytime.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeedInitial}
                  className="px-6 py-3 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase tracking-wider shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {seeding ? 'Initializing...' : '✨ Initialize Sample Catalogue'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Products', value: allProducts.length, target: 'products' as AdminTab },
                { label: 'Low Stock', value: lowStockCount, target: 'products' as AdminTab },
                { label: 'New Enquiries', value: newEnquiriesCount, target: 'enquiries' as AdminTab },
                { label: 'Pending Visits', value: pendingAppCount, target: 'appointments' as AdminTab },
                { label: 'Active Orders', value: activeOrdersCount, target: 'orders' as AdminTab },
                { label: 'Pending Reviews', value: pendingReviewCount, target: 'reviews' as AdminTab },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setTab(stat.target)}
                  className="bg-[#151310] border border-[#2A251C] hover:border-[#C9A44C]/60 p-5 text-left transition-colors cursor-pointer"
                >
                  <p className="text-xs text-[#B4A994]">{stat.label}</p>
                  <p className="font-display text-3xl text-[#DFC378] mt-2 tabular-nums">
                    {stat.value}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#151310] border border-[#2A251C] p-6 space-y-3">
                <h3 className="font-display text-lg text-[#F5EFE2]">Quick Actions</h3>
                <div className="flex flex-wrap gap-2.5 text-xs">
                  <button type="button" onClick={() => setTab('products')} className="px-4 py-2 border border-[#2A251C] text-[#DFC378] hover:border-[#C9A44C] cursor-pointer">
                    💍 Manage Jewellery
                  </button>
                  <button type="button" onClick={() => setTab('settings')} className="px-4 py-2 border border-[#2A251C] text-[#DFC378] hover:border-[#C9A44C] cursor-pointer">
                    📍 Add Address / Map
                  </button>
                  <button type="button" onClick={() => setTab('orders')} className="px-4 py-2 border border-[#2A251C] text-[#DFC378] hover:border-[#C9A44C] cursor-pointer">
                    📦 Update Order Status
                  </button>
                  <button type="button" onClick={() => setTab('guide')} className="px-4 py-2 border border-[#2A251C] text-[#F5EFE2] hover:border-[#C9A44C] cursor-pointer">
                    📘 Owner Guide
                  </button>
                </div>
              </div>

              <div className="bg-[#151310] border border-[#2A251C] p-6 space-y-2">
                <h3 className="font-display text-lg text-[#F5EFE2]">Storefront Status</h3>
                <p className="text-xs text-[#B4A994]">
                  Location Map: {settings.streetAddress || settings.mapsEmbedUrl ? '✅ Active on Contact page' : 'Hidden until address is added in Site & Contact'}
                </p>
                <p className="text-xs text-[#B4A994]">
                  Published Reviews: <span className="tabular-nums text-[#F5EFE2]">{allReviews.filter((r) => r.status === 'approved').length}</span>
                </p>
                <p className="text-xs text-[#B4A994]">
                  Contact WhatsApp: <span className="tabular-nums text-[#F5EFE2]">+91 {settings.whatsapp}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <AdminProductsTab products={allProducts} onChanged={handleChanged} pushToast={pushToast} />
        )}
        {tab === 'settings' && (
          <AdminSettingsTab settings={settings} onChanged={handleChanged} pushToast={pushToast} />
        )}
        {tab === 'content' && (
          <div className="space-y-8">
            <AdminServicesTab services={allServices} onChanged={handleChanged} pushToast={pushToast} />
            <AdminFaqsTab faqs={allFaqs} onChanged={handleChanged} pushToast={pushToast} />
          </div>
        )}
        {tab === 'gallery' && (
          <AdminGalleryTab gallery={allGallery} onChanged={handleChanged} pushToast={pushToast} />
        )}
        {tab === 'enquiries' && (
          <AdminEnquiriesTab enquiries={allEnquiries} settings={settings} onChanged={handleChanged} pushToast={pushToast} />
        )}
        {tab === 'appointments' && (
          <AdminAppointmentsTab appointments={allAppointments} settings={settings} onChanged={handleChanged} pushToast={pushToast} />
        )}
        {tab === 'orders' && (
          <AdminOrdersTab orders={allOrders} settings={settings} onChanged={handleChanged} pushToast={pushToast} />
        )}
        {tab === 'reviews' && (
          <AdminReviewsTab reviews={allReviews} onChanged={handleChanged} pushToast={pushToast} />
        )}
        {tab === 'access' && isOwner && (
          <AdminAccessTab
            invites={allInvites}
            admins={allAdmins}
            ownerEmail={ADMIN_EMAILS[0]}
            onChanged={handleChanged}
            pushToast={pushToast}
          />
        )}
        {tab === 'guide' && <AdminGuideTab />}
      </div>
    </div>
  );
}

function queryLimit(colName: string, max: number) {
  return query(collection(db, colName), limit(max));
}
