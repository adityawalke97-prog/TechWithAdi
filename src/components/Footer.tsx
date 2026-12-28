import { Github, Linkedin, Mail } from 'lucide-react';
import type { SiteContent } from '../types';

interface FooterProps {
  content: SiteContent;
  onNavigate: (path: string, sectionId?: string) => void;
}

export default function Footer({ content, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-[#050912]/90">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white"
            >
              {content.brandName}
            </a>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {content.motto}
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {content.tagline} Built by {content.ownerName}, {content.location}.
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Navigation</p>
            <ul className="grid grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-400">
              {[
                { label: 'About', id: 'about' },
                { label: 'Skills', id: 'skills' },
                { label: 'Work', id: 'work' },
                { label: 'Services', id: 'services' },
                { label: 'Pricing', id: 'pricing' },
                { label: 'Contact', id: 'contact' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`/#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/', link.id);
                    }}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Connect</p>
            <div className="flex items-center gap-2.5">
              <a
                href={`mailto:${content.email}`}
                aria-label="Email Aditya Walke"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={content.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Aditya Walke on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={content.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Aditya Walke on GitHub"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 dark:border-slate-800/80 pt-6 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {content.brandName} · {content.ownerName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Admin Portal
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
