import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  onGoHome: () => void;
}

export default function NotFoundPage({ onGoHome }: NotFoundPageProps) {
  return (
    <main className="relative z-10 flex min-h-[70vh] flex-col items-center justify-center px-4 py-20 text-center">
      <p className="font-mono text-sm font-medium text-blue-600 dark:text-blue-400">404</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-400">
        The page you are looking for does not exist or may have moved. Head back to the TechWithAdi portfolio to explore projects or send an inquiry.
      </p>
      <button
        type="button"
        onClick={onGoHome}
        className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Return Home
      </button>
    </main>
  );
}
