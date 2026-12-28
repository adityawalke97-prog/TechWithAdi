import {
  ArrowRight,
  Building2,
  Check,
  GraduationCap,
  Layers,
  Layout,
  RefreshCw,
  ShoppingBag,
  User,
  Wrench,
} from 'lucide-react';
import type { InquiryProjectType, PricingTier, ServiceItem } from '../types';

interface ServicesPricingSectionProps {
  services: ServiceItem[];
  pricing: PricingTier[];
  onGetQuote: (projectType: InquiryProjectType, contextNote?: string) => void;
}

const SERVICE_ICONS: Record<string, typeof Building2> = {
  building: Building2,
  user: User,
  'shopping-bag': ShoppingBag,
  layout: Layout,
  layers: Layers,
  refresh: RefreshCw,
  graduation: GraduationCap,
  wrench: Wrench,
};

export default function ServicesPricingSection({
  services,
  pricing,
  onGetQuote,
}: ServicesPricingSectionProps) {
  return (
    <>
      {/* Services Section */}
      <section id="services" className="relative z-10 scroll-mt-20 py-20 sm:py-24 border-t border-slate-200/80 dark:border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">My Services</p>
            <h2 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Web Development Tailored to Your Goals
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              From business websites and online stores to custom full-stack applications and college projects.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service, index) => {
              const Icon = SERVICE_ICONS[service.iconKey] || Layers;
              return (
                <article
                  key={service.id}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-slate-950 dark:text-white">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {service.description}
                    </p>

                    {service.benefits.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-slate-100 dark:border-slate-800/80 pt-4">
                        {service.benefits.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onGetQuote(service.projectType, `Requesting a quote for: ${service.title}.`)
                    }
                    className="mt-6 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700/80 px-4 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Get a Quote
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="relative z-10 scroll-mt-20 py-20 sm:py-24 border-t border-slate-200/80 dark:border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Pricing</p>
            <h2 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Clear Scope, Custom Quote
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Every project has different goals and features. Share your requirements to receive a transparent quote tailored to your budget.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {pricing.map((tier) => (
              <div
                key={tier.id}
                className={`flex flex-col justify-between rounded-2xl border p-7 sm:p-8 transition-all duration-200 ${
                  tier.recommended
                    ? 'border-blue-500/60 bg-white dark:bg-[#0E1730] shadow-xl shadow-blue-600/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                      {tier.name}
                    </h3>
                    {tier.recommended && (
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        Most Requested
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{tier.audience}</p>

                  <p className="mt-6 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                    {tier.priceDisplay || 'Request Custom Quote'}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {tier.description}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-slate-100 dark:border-slate-800/80 pt-6">
                    {tier.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onGetQuote(tier.projectType, `Interested in the ${tier.name} package.`)
                  }
                  className={`mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    tier.recommended
                      ? 'text-white twa-gradient-btn shadow-md shadow-blue-600/20'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  Request Custom Quote
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
