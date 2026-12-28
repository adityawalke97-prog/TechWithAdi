import { Code, Database, GraduationCap, MapPin, Server, Wrench } from 'lucide-react';
import type { SiteContent } from '../types';

interface AboutSkillsSectionProps {
  content: SiteContent;
}

const SKILL_GROUPS = [
  {
    title: 'Frontend',
    subtitle: 'Interfaces built for every screen size',
    icon: Code,
    items: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Web Design'],
  },
  {
    title: 'Backend',
    subtitle: 'Reliable server logic & REST APIs',
    icon: Server,
    items: ['Python', 'Flask', 'Java', 'JDBC'],
  },
  {
    title: 'Database',
    subtitle: 'Structured relational data storage',
    icon: Database,
    items: ['MySQL', 'TiDB Cloud'],
  },
  {
    title: 'Tools',
    subtitle: 'Clean workflow & version control',
    icon: Wrench,
    items: ['Git', 'GitHub', 'VS Code', 'IntelliJ IDEA'],
  },
];

export default function AboutSkillsSection({ content }: AboutSkillsSectionProps) {
  return (
    <section id="about" className="relative z-10 scroll-mt-20 py-20 sm:py-24 border-t border-slate-200/80 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* About Me Split */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">About</p>
            <h2 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              {content.aboutHeading}
            </h2>

            <div className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-800">
                  <img
                    src="/assets/aistudio/IMG-20261216-WA0000_3a460d91.jpg"
                    alt={content.ownerName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {content.ownerName}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                    <span className="truncate">{content.location}</span>
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-4">
                {content.professionalTitle}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <p className="max-w-2xl text-base leading-[1.75] text-slate-700 dark:text-slate-300 sm:text-lg">
              {content.aboutBio}
            </p>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-950 dark:text-white">
                <GraduationCap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <span>Education</span>
              </div>
              <div className="mt-4 space-y-1.5 text-sm sm:text-base">
                <p className="font-semibold text-slate-900 dark:text-slate-100">{content.educationDegree}</p>
                <p className="text-slate-600 dark:text-slate-300">{content.educationInstitution}</p>
                <p className="text-slate-600 dark:text-slate-400">{content.educationUniversity}</p>
                <p className="pt-1 text-sm font-medium text-blue-600 dark:text-blue-400">
                  {content.educationGraduation}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Technical Skills */}
        <div id="skills" className="mt-20 scroll-mt-24 sm:mt-24">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Technical Skills</p>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Technologies I Build With
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
              Practical full-stack tools for clean web interfaces, reliable backend APIs, and relational databases.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SKILL_GROUPS.map((group) => {
              const Icon = group.icon;
              return (
                <div
                  key={group.title}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-5 font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {group.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{group.subtitle}</p>
                  <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800/80">
                    {group.items.map((skill) => (
                      <li
                        key={skill}
                        className="py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
