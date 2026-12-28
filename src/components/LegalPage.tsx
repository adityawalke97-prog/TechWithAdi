import { ArrowLeft } from 'lucide-react';
import type { SiteContent } from '../types';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  content: SiteContent;
  onBackHome: () => void;
}

export default function LegalPage({ type, content, onBackHome }: LegalPageProps) {
  const isPrivacy = type === 'privacy';

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
        {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
      </h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Last updated: December 2026 · {content.brandName} ({content.ownerName})
      </p>

      <div className="mt-8 space-y-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 sm:p-8 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        {isPrivacy ? (
          <>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                1. Information Collected
              </h2>
              <p>
                When you submit a project inquiry on {content.brandName}, we collect only the details you provide:
                your name, optional business name, email address, WhatsApp number, project type, budget range,
                project description, expected deadline, and optional reference website URL.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                2. How Your Information Is Used
              </h2>
              <p>
                Inquiry information is used solely to evaluate your project requirements, prepare a custom quote,
                and communicate with you regarding freelance development services. Your contact details are never
                sold, rented, or shared with third-party advertisers.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                3. Data Retention &amp; Removal
              </h2>
              <p>
                Inquiries are retained privately inside the administrator portal to manage active and past client
                conversations. To request updates or deletion of your inquiry data, email{' '}
                <a href={`mailto:${content.email}`} className="text-blue-600 dark:text-blue-400 underline">
                  {content.email}
                </a>
                .
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                4. External Links
              </h2>
              <p>
                This website links to external services such as LinkedIn, GitHub, and WhatsApp. Those platforms
                operate under their own privacy policies once you navigate to them.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                1. Project Inquiries &amp; Quotes
              </h2>
              <p>
                Submitting an inquiry through {content.brandName} does not create a binding contract or payment
                obligation. All project scopes, timelines, and custom quotes are confirmed in writing before work begins.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                2. Deliverables &amp; Client Materials
              </h2>
              <p>
                Clients agree to provide accurate business details, copy, logos, and media they hold permission to use.
                Final deliverable ownership and handoff terms are outlined individually in each project agreement.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                3. Portfolio Content
              </h2>
              <p>
                All brand assets, code previews, and project descriptions displayed on {content.brandName} belong to{' '}
                {content.ownerName} unless credited otherwise, and may not be copied or redistributed without permission.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                4. Contact
              </h2>
              <p>
                For questions regarding these terms, contact {content.ownerName} at{' '}
                <a href={`mailto:${content.email}`} className="text-blue-600 dark:text-blue-400 underline">
                  {content.email}
                </a>
                .
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
