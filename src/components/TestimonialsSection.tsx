import type { TestimonialItem } from '../types';

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
}

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      className="relative z-10 py-20 sm:py-24 border-t border-slate-200/80 dark:border-slate-800/70"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Client Feedback</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Verified Client Notes
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6"
            >
              <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                &ldquo;{item.quote}&rdquo;
              </p>
              <footer className="mt-6 border-t border-slate-100 dark:border-slate-800/80 pt-4 text-sm">
                <p className="font-semibold text-slate-950 dark:text-white">{item.clientName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {[item.clientRole, item.organization, item.projectName].filter(Boolean).join(' · ')}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
