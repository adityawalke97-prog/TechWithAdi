import { useEffect, useState } from 'react';
import { ArrowUp, Mail, MessageCircle, X } from 'lucide-react';
import type { SiteContent } from '../types';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/validation';

interface FloatingActionsProps {
  content: SiteContent;
  showWhatsAppModal: boolean;
  onOpenWhatsAppModal: () => void;
  onCloseWhatsAppModal: () => void;
  onNavigateInquiry: () => void;
}

export default function FloatingActions({
  content,
  showWhatsAppModal,
  onOpenWhatsAppModal,
  onCloseWhatsAppModal,
  onNavigateInquiry,
}: FloatingActionsProps) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappUrl = buildWhatsAppUrl(content.whatsappNumber, DEFAULT_WHATSAPP_MESSAGE);

  return (
    <>
      <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2.5 sm:bottom-6 sm:right-6">
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll to top"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-[#0C1324]/95 text-slate-700 dark:text-slate-200 shadow-lg backdrop-blur-md hover:border-blue-500 transition-all cursor-pointer"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message Aditya on WhatsApp"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/25 hover:bg-emerald-700 transition-all"
          >
            <MessageCircle className="h-5 w-5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={onOpenWhatsAppModal}
            aria-label="WhatsApp contact options"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/25 hover:bg-emerald-700 transition-all cursor-pointer"
          >
            <MessageCircle className="h-5 w-5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </button>
        )}
      </div>

      {/* Modal when WhatsApp placeholder is not yet replaced */}
      {showWhatsAppModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={onCloseWhatsAppModal}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 id="wa-modal-title" className="font-display text-lg font-bold text-slate-950 dark:text-white">
                WhatsApp Contact
              </h3>
              <button
                type="button"
                onClick={onCloseWhatsAppModal}
                aria-label="Close WhatsApp dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              A live WhatsApp number has not been set yet (<span className="font-mono text-xs">{content.whatsappNumber}</span>).
              Site owners can set it inside <span className="font-medium">Admin Portal → Content &amp; Pricing</span>. In the meantime, send a project inquiry or email directly.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  onCloseWhatsAppModal();
                  onNavigateInquiry();
                }}
                className="inline-flex flex-1 min-h-[42px] items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
              >
                Open Inquiry Form
              </button>
              <a
                href={`mailto:${content.email}`}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Mail className="h-4 w-4" />
                Email
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
