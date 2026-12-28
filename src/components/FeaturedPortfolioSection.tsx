import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, ExternalLink, Github, X } from 'lucide-react';
import { PROJECT_CATEGORIES, type InquiryProjectType, type ProjectCategory, type ProjectItem } from '../types';
import { filterProjectsByCategory, isSafeHttpUrl } from '../utils/validation';
import PlacementProGallery from './PlacementProGallery';

interface FeaturedPortfolioSectionProps {
  projects: ProjectItem[];
  onRequestSimilar: (projectType: InquiryProjectType, contextNote?: string) => void;
}

const FILTER_OPTIONS: Array<ProjectCategory | 'All'> = ['All', ...PROJECT_CATEGORIES];

export default function FeaturedPortfolioSection({
  projects,
  onRequestSimilar,
}: FeaturedPortfolioSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory | 'All'>('All');
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const featuredProject = projects.find((p) => p.featured) ?? projects[0] ?? null;
  const filteredProjects = filterProjectsByCategory(projects, selectedCategory);

  const openProjectLink = (url: string, label: string) => {
    if (url && isSafeHttpUrl(url)) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    setNotice(
      `${label} link is not published yet. Request a live walkthrough via the project inquiry form, or configure the URL in the Admin Portal.`
    );
    window.setTimeout(() => setNotice(null), 5000);
  };

  return (
    <section id="work" className="relative z-10 scroll-mt-20 py-20 sm:py-24 border-t border-slate-200/80 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Featured Project Showcase */}
        {featuredProject && (
          <div className="mb-20 sm:mb-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {featuredProject.statusLabel || 'Featured Project'}
                </p>
                <h2 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                  {featuredProject.title}
                </h2>
              </div>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {featuredProject.category}
              </span>
            </div>

            {notice && (
              <div
                role="status"
                className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-sm text-blue-900 dark:text-blue-100"
              >
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  aria-label="Dismiss notice"
                  className="text-blue-700 dark:text-blue-300 hover:underline shrink-0 cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}

            <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 sm:p-8 lg:p-10 shadow-sm">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                {/* Gallery Column */}
                <div className="lg:col-span-7">
                  {featuredProject.id === 'proj-placementpro' ? (
                    <PlacementProGallery />
                  ) : (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10 p-8 min-h-[280px] flex flex-col justify-end">
                      <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                        {featuredProject.category}
                      </p>
                      <p className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white">
                        {featuredProject.title}
                      </p>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {featuredProject.subtitle}
                      </p>
                    </div>
                  )}
                </div>

                {/* Details Column */}
                <div className="flex flex-col justify-between lg:col-span-5 space-y-6">
                  <div className="space-y-5">
                    <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                      {featuredProject.description}
                    </p>

                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Technology Stack
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {featuredProject.techStack.join(' · ')}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Key Features
                      </p>
                      <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                        {featuredProject.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 dark:border-slate-800/80 pt-5">
                    <button
                      type="button"
                      onClick={() => openProjectLink(featuredProject.liveDemoUrl, 'Live Demo')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold text-white twa-gradient-btn cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Live Demo
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openProjectLink(featuredProject.githubUrl, 'GitHub')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-[13px] font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestSimilar('Web Application', `Interested in a walkthrough of ${featuredProject.title} or a similar custom platform.`)
                      }
                      className="inline-flex min-h-[40px] items-center gap-1 px-2 text-[13px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Request Walkthrough
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* My Work / Portfolio Gallery */}
        <div>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">My Work</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                Selected Portfolio
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Real projects only — starting with PlacementPro and expanding as new client work ships.
              </p>
            </div>

            {/* Interactive Category Filter Buttons */}
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap lg:flex-nowrap shrink-0 gap-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 p-1"
            >
              {FILTER_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-[#0C1324]/60 px-6 py-14 text-center">
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                No published projects in {selectedCategory} yet
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                Only real, completed work is displayed here. Have a project in mind for this category? Let&apos;s build it together.
              </p>
              <button
                type="button"
                onClick={() => {
                  const mapped: InquiryProjectType =
                    selectedCategory === 'E-commerce'
                      ? 'E-commerce Website'
                      : selectedCategory === 'Portfolio Websites'
                        ? 'Portfolio Website'
                        : selectedCategory === 'Student Projects'
                          ? 'College Project'
                          : selectedCategory === 'Business Websites'
                            ? 'Business Website'
                            : 'Web Application';
                  onRequestSimilar(mapped);
                }}
                className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
              >
                Start a {selectedCategory === 'All' ? 'Project' : selectedCategory.replace(/s$/, '')}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{project.category}</span>
                      {project.featured && (
                        <>
                          <span className="font-medium text-blue-600 dark:text-blue-400">Featured</span>
                        </>
                      )}
                    </div>
                    <h4 className="mt-3 font-display text-xl font-semibold text-slate-950 dark:text-white">
                      {project.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                      {project.description}
                    </p>
                    <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                      {project.techStack.slice(0, 5).join(' · ')}
                      {project.techStack.length > 5 ? ` · +${project.techStack.length - 5} more` : ''}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-4 border-t border-slate-100 dark:border-slate-800/80 pt-4 text-sm font-medium">
                    <button
                      type="button"
                      onClick={() => setModalProject(project)}
                      className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      View Details
                    </button>
                    {project.liveDemoUrl && isSafeHttpUrl(project.liveDemoUrl) && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                      >
                        Live Demo
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Project Detail Modal */}
      {modalProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setModalProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  {modalProject.category}
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white"
                >
                  {modalProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalProject(null)}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {modalProject.description}
            </p>

            {modalProject.techStack.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Tech Stack</p>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {modalProject.techStack.join(' · ')}
                </p>
              </div>
            )}

            {modalProject.features.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Key Features</p>
                <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {modalProject.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
              <button
                type="button"
                onClick={() => openProjectLink(modalProject.liveDemoUrl, 'Live Demo')}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
              >
                Live Demo
                <ExternalLink className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openProjectLink(modalProject.githubUrl, 'GitHub')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Github className="h-4 w-4" />
                GitHub
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = modalProject.title;
                  setModalProject(null);
                  onRequestSimilar('Web Application', `Interested in building a project similar to ${title}.`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Build Something Similar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
