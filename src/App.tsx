import React from 'react';
import { AppProvider, useApp } from './lib/store';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { ToastStack } from './components/Common';
import { HomePage } from './pages/HomePage';
import { CollectionsPage } from './pages/CollectionsPage';
import { ProductDetailView } from './components/ProductDetailView';
import { AboutPage, ServicesPage } from './pages/AboutAndServicesPages';
import { GalleryPage, ReviewsPage } from './pages/GalleryAndReviewsPages';
import { FaqPage, TrackOrderPage } from './pages/FaqAndTrackOrderPages';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const { route, toasts, dismissToast } = useApp();

  const renderPage = () => {
    switch (route) {
      case 'collections':
        return <CollectionsPage />;
      case 'product':
        return <ProductDetailView />;
      case 'about':
        return <AboutPage />;
      case 'services':
        return <ServicesPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'reviews':
        return <ReviewsPage />;
      case 'faq':
        return <FaqPage />;
      case 'track-order':
        return <TrackOrderPage />;
      case 'contact':
        return <ContactPage />;
      case 'admin':
        return <AdminPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0A08] text-[#F5EFE2]">
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <WhatsAppFloat />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
