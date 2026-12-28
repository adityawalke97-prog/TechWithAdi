import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MessageCircle, Send } from 'lucide-react';
import { BUDGET_RANGES, INQUIRY_PROJECT_TYPES, type InquiryProjectType, type SiteContent } from '../types';
import { submitInquiry, type InquirySubmissionResponse } from '../utils/api';
import {
  buildWhatsAppUrl,
  formatInquiryWhatsAppSummary,
  validateInquiryInput,
} from '../utils/validation';

interface InquirySectionProps {
  content: SiteContent;
  preselectedProjectType: InquiryProjectType;
  preselectedNote: string;
  onClearPreselect: () => void;
}

export default function InquirySection({
  content,
  preselectedProjectType,
  preselectedNote,
  onClearPreselect,
}: InquirySectionProps) {
  const formStartedAtRef = useRef<number>(Date.now());
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [projectType, setProjectType] = useState<string>(preselectedProjectType || 'Business Website');
  const [budgetRange, setBudgetRange] = useState<string>(BUDGET_RANGES[1]);
  const [description, setDescription] = useState('');
  const [expectedDeadline, setExpectedDeadline] = useState('');
  const [referenceWebsite, setReferenceWebsite] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<InquirySubmissionResponse | null>(null);

  useEffect(() => {
    if (preselectedProjectType) {
      setProjectType(preselectedProjectType);
    }
    if (preselectedNote) {
      setDescription((prev) => (prev.trim().length === 0 ? `${preselectedNote} ` : prev));
    }
    if (preselectedProjectType || preselectedNote) {
      onClearPreselect();
    }
  }, [preselectedProjectType, preselectedNote, onClearPreselect]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const payload = {
      fullName,
      businessName,
      email,
      whatsappNumber,
      projectType,
      budgetRange,
      description,
      expectedDeadline,
      referenceWebsite,
      websiteHoneypot,
      formStartedAt: formStartedAtRef.current,
    };

    const validation = validateInquiryInput(payload, { checkTiming: false });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const response = await submitInquiry(payload);
      setConfirmation(response);
      setFullName('');
      setBusinessName('');
      setEmail('');
      setWhatsappNumber('');
      setDescription('');
      setExpectedDeadline('');
      setReferenceWebsite('');
      setWebsiteHoneypot('');
      formStartedAtRef.current = Date.now();
    } catch (err) {
      const typedErr = err as Error & { fieldErrors?: Record<string, string> };
      if (typedErr.fieldErrors) {
        setErrors(typedErr.fieldErrors);
      }
      setSubmitError(typedErr.message || 'Could not submit your inquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmation(null);
    setErrors({});
    setSubmitError(null);
    formStartedAtRef.current = Date.now();
  };

  const confirmationWhatsAppUrl = confirmation
    ? buildWhatsAppUrl(
        content.whatsappNumber,
        formatInquiryWhatsAppSummary(
          confirmation.fullName,
          confirmation.projectType,
          confirmation.budgetRange,
          confirmation.referenceId
        )
      )
    : null;

  const inputBaseClass =
    'w-full rounded-lg border bg-white dark:bg-[#070D1C] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus:border-blue-500 focus:outline-none';

  return (
    <section
      id="inquiry"
      className="relative z-10 scroll-mt-20 py-20 sm:py-24 border-t border-slate-200/80 dark:border-slate-800/70"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Context Column */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Start a Project</p>
              <h2 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Tell Me About Your Idea
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Fill in the project brief and Aditya will review your scope, timeline, and budget to follow up directly.
              </p>
            </div>

            <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-6 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">Direct Email</p>
                  <a
                    href={`mailto:${content.email}`}
                    className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 break-all"
                  >
                    {content.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">WhatsApp &amp; Phone</p>
                  <p className="text-slate-600 dark:text-slate-400 tabular-nums">
                    {buildWhatsAppUrl(content.whatsappNumber) ? (
                      <a
                        href={buildWhatsAppUrl(content.whatsappNumber) || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        {content.whatsappNumber}
                      </a>
                    ) : (
                      'Include your WhatsApp number for faster project discussions and quote updates.'
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 sm:p-8 shadow-sm">
              {confirmation ? (
                <div className="space-y-6 py-4 twa-fade-in">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                      Inquiry Received, {confirmation.fullName}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                      Your project brief has been saved securely. Keep your reference ID below for follow-ups.
                    </p>
                    <p className="mt-4 font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                      Reference ID: {confirmation.referenceId}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 border-t border-slate-100 dark:border-slate-800 pt-6">
                    {confirmationWhatsAppUrl ? (
                      <a
                        href={confirmationWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Continue on WhatsApp
                      </a>
                    ) : (
                      <a
                        href={`mailto:${content.email}?subject=${encodeURIComponent(
                          `TechWithAdi Inquiry (${confirmation.referenceId})`
                        )}`}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white twa-gradient-btn"
                      >
                        <Mail className="h-4 w-4" />
                        Email Aditya Directly
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                    >
                      {submitError}
                    </div>
                  )}

                  {/* Honeypot spam trap */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="twa-company-website">Leave this field empty</label>
                    <input
                      id="twa-company-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={websiteHoneypot}
                      onChange={(e) => setWebsiteHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-fullName" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="inq-fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className={`${inputBaseClass} ${
                          errors.fullName ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="inq-businessName" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                        Business / Company Name <span className="text-xs font-normal text-slate-500">(optional)</span>
                      </label>
                      <input
                        id="inq-businessName"
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Shop, startup, or organization"
                        className={`${inputBaseClass} border-slate-300 dark:border-slate-700`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-email" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="inq-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={`${inputBaseClass} ${
                          errors.email ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="inq-whatsapp" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                        WhatsApp Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="inq-whatsapp"
                        type="tel"
                        required
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className={`${inputBaseClass} ${
                          errors.whatsappNumber ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      />
                      {errors.whatsappNumber && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.whatsappNumber}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-projectType" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                        Project Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="inq-projectType"
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value)}
                        className={`${inputBaseClass} border-slate-300 dark:border-slate-700`}
                      >
                        {INQUIRY_PROJECT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="inq-budget" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                        Budget Range <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="inq-budget"
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className={`${inputBaseClass} border-slate-300 dark:border-slate-700`}
                      >
                        {BUDGET_RANGES.map((range) => (
                          <option key={range} value={range}>
                            {range}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="inq-description" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Project Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="inq-description"
                      rows={4}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the website or application you want to build, key features, and your goals..."
                      className={`${inputBaseClass} ${
                        errors.description ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                      }`}
                    />
                    {errors.description && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.description}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-deadline" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                        Expected Deadline <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="inq-deadline"
                        type="text"
                        required
                        value={expectedDeadline}
                        onChange={(e) => setExpectedDeadline(e.target.value)}
                        placeholder="e.g., 3–4 weeks, or a target date"
                        className={`${inputBaseClass} ${
                          errors.expectedDeadline ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      />
                      {errors.expectedDeadline && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.expectedDeadline}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="inq-reference" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                        Reference Website <span className="text-xs font-normal text-slate-500">(optional)</span>
                      </label>
                      <input
                        id="inq-reference"
                        type="url"
                        value={referenceWebsite}
                        onChange={(e) => setReferenceWebsite(e.target.value)}
                        placeholder="https://example.com"
                        className={`${inputBaseClass} ${
                          errors.referenceWebsite ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      />
                      {errors.referenceWebsite && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.referenceWebsite}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Your details are kept private and used only to respond to your inquiry.
                    </p>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-7 py-3 text-sm font-semibold text-white twa-gradient-btn shadow-lg shadow-blue-600/20 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                    >
                      <Send className="h-4 w-4" />
                      {isSubmitting ? 'Submitting...' : 'Send Project Inquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
