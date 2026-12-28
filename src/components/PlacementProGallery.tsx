import { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Code2, MessageSquare, Trophy } from 'lucide-react';

const SLIDES = [
  {
    id: 'dashboard',
    label: 'Student Dashboard',
    caption: 'Central hub connecting study modules, coding tests, mock interviews, and feedback.',
  },
  {
    id: 'coding',
    label: 'Coding Practice',
    caption: 'Dedicated workspace for technical coding practice, MCQs, and structured test prep.',
  },
  {
    id: 'interview',
    label: 'Mock Interviews',
    caption: 'Interactive interview simulation paired with reviewable interview history.',
  },
  {
    id: 'tracker',
    label: 'Tracker & Leaderboard',
    caption: 'Subject-wise learning tracker, study progress views, and peer leaderboard.',
  },
];

export default function PlacementProGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SLIDES[activeIndex];

  const prev = () => setActiveIndex((i) => (i === 0 ? SLIDES.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === SLIDES.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-4">
      {/* Interactive screen switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="PlacementPro screen previews"
          className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-900/90 p-1"
        >
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              onClick={() => setActiveIndex(idx)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeIndex === idx
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {slide.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous PlacementPro preview"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next PlacementPro preview"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Browser-styled interface preview frame */}
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#0A1122] text-slate-100 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#060B17] px-4 py-2.5 text-xs text-slate-400">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
          </div>
          <span className="font-mono text-[11px] text-slate-300">PlacementPro · {current.label}</span>
          <span className="text-[11px] text-slate-500">Module Preview</span>
        </div>

        <div className="p-5 sm:p-6 min-h-[290px] flex flex-col justify-between">
          {current.id === 'dashboard' && (
            <div className="space-y-5 twa-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-blue-400">Placement Training Portal</p>
                  <p className="font-display text-lg font-semibold text-white">Student Preparation Hub</p>
                </div>
                <span className="text-xs text-slate-400">Flask · MySQL · TiDB Cloud</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { title: 'Coding Practice', desc: 'Problem solving & tests', icon: Code2 },
                  { title: 'Mock Interviews', desc: 'Practice & review history', icon: MessageSquare },
                  { title: 'Subject Tracker', desc: 'Topic-by-topic progress', icon: BookOpen },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.title} className="rounded-lg border border-slate-800 bg-slate-900/70 p-4">
                      <Icon className="h-4 w-4 text-blue-400" />
                      <p className="mt-3 text-sm font-semibold text-white">{card.title}</p>
                      <p className="mt-1 text-xs text-slate-400">{card.desc}</p>
                    </div>
                  );
                })}
              </div>
              <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                <span>Includes MCQ Practice, Student Leaderboard &amp; Feedback Center</span>
                <span className="text-blue-400 font-medium">Jinja Templates</span>
              </div>
            </div>
          )}

          {current.id === 'coding' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 twa-fade-in">
              <div className="sm:col-span-5 rounded-lg border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                <p className="text-xs font-medium text-blue-400">Technical Coding Tests</p>
                <p className="text-sm font-semibold text-white">Practice &amp; MCQ Flow</p>
                <ul className="space-y-2 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                    Topic-wise coding exercises
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                    Timed technical test sessions
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                    Multiple-choice aptitude practice
                  </li>
                </ul>
              </div>
              <div className="sm:col-span-7 rounded-lg border border-slate-800 bg-[#060A16] p-4 font-mono text-[11px] leading-relaxed text-slate-200">
                <p className="text-slate-500 mb-2"># Sample route structure</p>
                <p><span className="text-violet-400">@app.route</span>(<span className="text-emerald-300">&quot;/coding-practice&quot;</span>)</p>
                <p><span className="text-blue-400">def</span> coding_practice():</p>
                <p className="pl-4">problems = fetch_problems(category)</p>
                <p className="pl-4">history = get_student_attempts()</p>
                <p className="pl-4"><span className="text-blue-400">return</span> render_template(</p>
                <p className="pl-8 text-emerald-300">&quot;practice.html&quot;</p>
                <p className="pl-4">)</p>
              </div>
            </div>
          )}

          {current.id === 'interview' && (
            <div className="space-y-4 twa-fade-in">
              <div className="flex items-center justify-between">
                <p className="font-display text-base font-semibold text-white">Mock Interview System</p>
                <span className="text-xs text-slate-400">History &amp; Feedback</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { stage: '1. Role & Topic Selection', detail: 'Technical, HR, and core CS subjects' },
                  { stage: '2. Structured Practice Session', detail: 'Guided question flow for interview readiness' },
                  { stage: '3. Interview History Log', detail: 'Revisit previous sessions stored in MySQL / TiDB Cloud' },
                  { stage: '4. Feedback Center', detail: 'Actionable notes to focus upcoming preparation' },
                ].map((row) => (
                  <div
                    key={row.stage}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-2.5"
                  >
                    <span className="text-xs font-semibold text-white">{row.stage}</span>
                    <span className="text-xs text-slate-400">{row.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {current.id === 'tracker' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 twa-fade-in">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-blue-400">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Subject-wise Learning Tracker</span>
                </div>
                <div className="divide-y divide-slate-800 text-xs text-slate-200">
                  <div className="py-2 flex justify-between"><span>Data Structures &amp; Algorithms</span><span className="text-slate-400">Trackable</span></div>
                  <div className="py-2 flex justify-between"><span>Database Management (SQL)</span><span className="text-slate-400">Trackable</span></div>
                  <div className="py-2 flex justify-between"><span>Operating Systems &amp; OOP</span><span className="text-slate-400">Trackable</span></div>
                  <div className="py-2 flex justify-between"><span>Aptitude &amp; Communication</span><span className="text-slate-400">Trackable</span></div>
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-violet-400">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Student Leaderboard</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Encourages consistent preparation across students by organizing practice activity, test completion, and study progress inside a unified placement portal.
                </p>
                <p className="text-xs text-slate-400 pt-2 border-t border-slate-800">
                  Backed by relational tables in MySQL &amp; TiDB Cloud.
                </p>
              </div>
            </div>
          )}

          <p className="mt-5 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            {current.caption}
          </p>
        </div>
      </div>
    </div>
  );
}
