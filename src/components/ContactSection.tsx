import { ArrowUpRight, Github, Linkedin, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteContent } from '../types';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_MESSAGE,
  isWhatsAppConfigured,
  normalizeWhatsAppNumber,
} from '../utils/validation';

interface ContactSectionProps {
  content: SiteContent;
  onWhatsAppClick: () => void;
}

export default function ContactSection({ content, onWhatsAppClick }: ContactSectionProps) {
  const whatsappUrl = buildWhatsAppUrl(content.whatsappNumber, DEFAULT_WHATSAPP_MESSAGE);
  const hasWhatsApp = isWhatsAppConfigured(content.whatsappNumber);
  const phoneDigits = normalizeWhatsAppNumber(content.whatsappNumber);

  return (
    <section
      id="contact"
      className="relative z-10 scroll-mt-20 py-20 sm:py-24 border-t border-slate-200/80 dark:border-slate-800/70"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Contact</p>
          <h2 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {content.contactHeading}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Reach out to {content.ownerName} in {content.location} through phone, WhatsApp, email, LinkedIn, or GitHub.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {hasWhatsApp && (
            <a
              href={`tel:+${phoneDigits}`}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40"
            >
              <Phone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">Phone / WhatsApp</p>
              <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white tabular-nums group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {content.whatsappNumber}
              </p>
            </a>
          )}

          <a
            href={`mailto:${content.email}`}
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40"
          >
            <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">Email</p>
            <p className="mt-1 text-[13px] font-semibold text-slate-950 dark:text-white break-words lg:whitespace-nowrap group-hover:text-blue-600 dark:group-hover:text-blue-400">
              {content.email}
            </p>
          </a>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-5">
            <MapPin className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">Location</p>
            <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">{content.location}</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{content.ownerName}</p>
          </div>

          <a
            href={content.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40"
          >
            <div className="flex items-center justify-between">
              <Linkedin className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">LinkedIn</p>
            <p className="mt-1 text-[13px] font-semibold text-slate-950 dark:text-white break-words group-hover:text-blue-600 dark:group-hover:text-blue-400">
              aditya-walke-798769353
            </p>
          </a>

          <a
            href={content.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40"
          >
            <div className="flex items-center justify-between">
              <Github className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">GitHub</p>
            <p className="mt-1 text-[13px] font-semibold text-slate-950 dark:text-white break-words group-hover:text-blue-600 dark:group-hover:text-blue-400">
              adityawalke97-prog
            </p>
          </a>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          ) : (
            <button
              type="button"
              onClick={onWhatsAppClick}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-5 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              {hasWhatsApp ? 'Chat on WhatsApp' : 'WhatsApp (Configure Number)'}
            </button>
          )}
          {hasWhatsApp && (
            <a
              href={`tel:+${phoneDigits}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors tabular-nums"
            >
              <Phone className="h-4 w-4" />
              Call {content.whatsappNumber}
            </a>
          )}
          <a
            href={`mailto:${content.email}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Mail className="h-4 w-4" />
            Direct Email
          </a>
        </div>
      </div>
    </section>
  );
}
