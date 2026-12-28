import { useCallback, useEffect, useState } from 'react';
import AboutSkillsSection from './components/AboutSkillsSection';
import AdminDashboard from './components/AdminDashboard';
import ContactSection from './components/ContactSection';
import FeaturedPortfolioSection from './components/FeaturedPortfolioSection';
import FloatingActions from './components/FloatingActions';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import InquirySection from './components/InquirySection';
import LegalPage from './components/LegalPage';
import Navbar from './components/Navbar';
import NotFoundPage from './components/NotFoundPage';
import ParticleField from './components/ParticleField';
import ServicesPricingSection from './components/ServicesPricingSection';
import TestimonialsSection from './components/TestimonialsSection';
import type { InquiryProjectType, PublicSitePayload } from './types';
import { fetchPublicSite } from './utils/api';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => normalizePath(window.location.pathname));
  const [isDark, setIsDark] = useState<boolean>(() => document.documentElement.classList.contains('dark'));
  const [siteData, setSiteData] = useState<PublicSitePayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [preselectedProjectType, setPreselectedProjectType] = useState<InquiryProjectType>('Business Website');
  const [preselectedNote, setPreselectedNote] = useState('');
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  const loadSiteData = useCallback(async () => {
    try {
      const data = await fetchPublicSite();
      setSiteData(data);
      setLoadError(null);
    } catch (err) {
      setLoadError((err as Error).message || 'Unable to load portfolio data.');
    }
  }, []);

  useEffect(() => {
    loadSiteData();
  }, [loadSiteData]);

  useEffect(() => {
    const onPopState = () => setCurrentPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        try {
          localStorage.setItem('twa_theme', 'dark');
        } catch {}
      } else {
        document.documentElement.classList.remove('dark');
        try {
          localStorage.setItem('twa_theme', 'light');
        } catch {}
      }
      return next;
    });
  };

  const navigate = useCallback((targetPath: string, sectionId?: string) => {
    const clean = normalizePath(targetPath);
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
      setCurrentPath(clean);
    }
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openInquiryWithContext = useCallback(
    (projectType: InquiryProjectType, note: string = '') => {
      setPreselectedProjectType(projectType);
      setPreselectedNote(note);
      navigate('/', 'inquiry');
    },
    [navigate]
  );

  const clearPreselect = useCallback(() => {
    setPreselectedNote('');
  }, []);

  const brandName = siteData?.content.brandName || 'TechWithAdi';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F7F9FC] text-[#0F172A] dark:bg-[#060A14] dark:text-[#F1F5F9] transition-colors duration-200">
      <div className="twa-loading-bar" aria-hidden="true" />
      <ParticleField isDark={isDark} />

      {/* Subtle ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[560px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(59,130,246,0.16),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(59,130,246,0.20),rgba(124,58,237,0.08)_45%,transparent_75%)]"
      />

      <Navbar
        brandName={brandName}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        currentPath={currentPath}
      />

      {loadError && !siteData && (
        <main className="relative z-10 mx-auto max-w-xl px-4 py-24 text-center">
          <p className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Could not load TechWithAdi
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{loadError}</p>
          <button
            type="button"
            onClick={loadSiteData}
            className="mt-6 rounded-lg px-5 py-2.5 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
          >
            Try Again
          </button>
        </main>
      )}

      {siteData && currentPath === '/' && (
        <main className="relative z-10">
          <HeroSection
            content={siteData.content}
            onHireMe={() => navigate('/', 'inquiry')}
            onExploreWork={() => navigate('/', 'work')}
            onDiscussProject={() => navigate('/', 'contact')}
          />
          <AboutSkillsSection content={siteData.content} />
          <FeaturedPortfolioSection
            projects={siteData.projects}
            onRequestSimilar={openInquiryWithContext}
          />
          <ServicesPricingSection
            services={siteData.services}
            pricing={siteData.pricing}
            onGetQuote={openInquiryWithContext}
          />
          <TestimonialsSection testimonials={siteData.testimonials} />
          <InquirySection
            content={siteData.content}
            preselectedProjectType={preselectedProjectType}
            preselectedNote={preselectedNote}
            onClearPreselect={clearPreselect}
          />
          <ContactSection
            content={siteData.content}
            onWhatsAppClick={() => setShowWhatsAppModal(true)}
          />
        </main>
      )}

      {siteData && currentPath === '/admin' && (
        <AdminDashboard
          onBackHome={() => navigate('/')}
          onSiteDataChanged={loadSiteData}
        />
      )}

      {siteData && currentPath === '/privacy' && (
        <LegalPage type="privacy" content={siteData.content} onBackHome={() => navigate('/')} />
      )}

      {siteData && currentPath === '/terms' && (
        <LegalPage type="terms" content={siteData.content} onBackHome={() => navigate('/')} />
      )}

      {siteData &&
        currentPath !== '/' &&
        currentPath !== '/admin' &&
        currentPath !== '/privacy' &&
        currentPath !== '/terms' && <NotFoundPage onGoHome={() => navigate('/')} />}

      {siteData && currentPath !== '/admin' && (
        <>
          <Footer content={siteData.content} onNavigate={navigate} />
          <FloatingActions
            content={siteData.content}
            showWhatsAppModal={showWhatsAppModal}
            onOpenWhatsAppModal={() => setShowWhatsAppModal(true)}
            onCloseWhatsAppModal={() => setShowWhatsAppModal(false)}
            onNavigateInquiry={() => navigate('/', 'inquiry')}
          />
        </>
      )}
    </div>
  );
}
