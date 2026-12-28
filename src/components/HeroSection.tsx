import { ArrowRight, Code2, MessageSquare } from 'lucide-react';
import type { SiteContent } from '../types';

interface HeroSectionProps {
  content: SiteContent;
  onHireMe: () => void;
  onExploreWork: () => void;
  onDiscussProject: () => void;
}

export default function HeroSection({ content, onHireMe, onExploreWork, onDiscussProject }: HeroSectionProps) {
  return (
    <section className="relative z-10 pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-16 lg:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="mb-4 text-sm font-medium tracking-wide text-blue-600 dark:text-blue-400">
              {content.availabilityText}
            </p>

            <h1 className="font-display text-balance text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-[3.75rem]">
              Let&apos;s Build Something{' '}
              <span className="twa-gradient-text">Amazing</span> Together.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {content.heroSubheading}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{content.ownerName}</span>
              <span aria-hidden="true">·</span>
              <span>Full Stack Web Developer</span>
              <span aria-hidden="true">·</span>
              <span>{content.location}</span>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onHireMe}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white twa-gradient-btn shadow-lg shadow-blue-600/20 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                Hire Me
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onExploreWork}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 px-6 py-3 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Explore My Work
              </button>

              <button
                type="button"
                onClick={onDiscussProject}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline underline-offset-4 decoration-blue-500/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-4 w-4" />
                Let&apos;s Discuss Your Project
              </button>
            </div>
          </div>

          {/* Right Visual Anchor: Developer Portrait + Animated Code Snippet */}
          <div className="relative flex flex-col lg:col-span-5">
            <div className="relative h-full min-h-[380px] sm:min-h-[440px] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-slate-900 shadow-2xl shadow-blue-950/15 dark:shadow-black/50">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-indigo-600/10 to-purple-600/20"
              />
              <img
                src="/assets/aistudio/IMG-20261216-WA0000_3a460d91.jpg"
                alt="Aditya Walke, Full Stack Web Developer behind TechWithAdi"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#060A14]/90 via-[#060A14]/45 to-transparent"
              />

              {/* Subtle animated developer code card */}
              <div className="twa-float absolute bottom-4 left-4 right-4 sm:left-5 sm:right-5 rounded-xl border border-slate-700/70 bg-[#0A1124]/90 p-3.5 backdrop-blur-md">
                <div className="mb-2 flex items-center gap-2 text-xs text-slate-300">
                  <Code2 className="h-3.5 w-3.5 text-blue-400" />
                  <span className="font-mono text-[11px] tracking-tight text-slate-200">
                    techwithadi/stack.py
                  </span>
                </div>
                <pre className="font-mono text-[11px] leading-relaxed text-slate-200 overflow-x-auto">
                  <code>
                    <span className="text-violet-400">developer</span> = {'{\n'}
                    {'  '}<span className="text-blue-300">&quot;name&quot;</span>: <span className="text-emerald-300">&quot;Aditya Walke&quot;</span>,{'\n'}
                    {'  '}<span className="text-blue-300">&quot;stack&quot;</span>: [<span className="text-emerald-300">&quot;Python&quot;</span>, <span className="text-emerald-300">&quot;Flask&quot;</span>, <span className="text-emerald-300">&quot;Java&quot;</span>, <span className="text-emerald-300">&quot;MySQL&quot;</span>],{'\n'}
                    {'  '}<span className="text-blue-300">&quot;focus&quot;</span>: <span className="text-emerald-300">&quot;Responsive Web Apps&quot;</span>{'\n'}
                    {'}'}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Focus Strip Below Split */}
        <div className="mt-14 grid grid-cols-1 gap-6 border-t border-slate-200 dark:border-slate-800/80 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Core Craft', value: 'Business Websites & Portfolios' },
            { label: 'Full-Stack Build', value: 'Python · Flask · Java · JDBC' },
            { label: 'Data Layer', value: 'MySQL & TiDB Cloud' },
            { label: 'Tagline', value: content.tagline },
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
