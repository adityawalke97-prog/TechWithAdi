import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Inbox,
  Layers,
  Lock,
  LogOut,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import {
  INQUIRY_PROJECT_TYPES,
  PROJECT_CATEGORIES,
  type AdminStats,
  type InquiryItem,
  type InquiryProjectType,
  type InquiryStatus,
  type PricingTier,
  type ProjectCategory,
  type ProjectItem,
  type ServiceItem,
  type SiteContent,
  type TestimonialItem,
} from '../types';
import {
  bootstrapAdminPassword,
  createProjectRecord,
  createServiceRecord,
  createTestimonialRecord,
  deleteInquiryRecord,
  deleteProjectRecord,
  deleteServiceRecord,
  deleteTestimonialRecord,
  fetchAdminOverview,
  fetchAdminStatus,
  loginAdmin,
  logoutAdmin,
  savePricingTiers,
  saveSiteContent,
  updateInquiryRecord,
  updateProjectRecord,
  updateServiceRecord,
  type AdminStatusResponse,
} from '../utils/api';

interface AdminDashboardProps {
  onBackHome: () => void;
  onSiteDataChanged: () => Promise<void>;
}

type AdminTab = 'inquiries' | 'projects' | 'services' | 'content' | 'testimonials';

const INQUIRY_STATUSES: InquiryStatus[] = ['Pending', 'Contacted', 'In Progress', 'Completed'];

export default function AdminDashboard({ onBackHome, onSiteDataChanged }: AdminDashboardProps) {
  const [token, setToken] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] = useState<AdminStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('inquiries');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [pricing, setPricing] = useState<PricingTier[]>([]);
  const [content, setContent] = useState<SiteContent | null>(null);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);

  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'All'>('All');
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(null);
  const [inquiryNoteDraft, setInquiryNoteDraft] = useState('');
  const [flashMessage, setFlashMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Project editor state
  const [editingProject, setEditingProject] = useState<Partial<ProjectItem> | null>(null);
  const [projTechText, setProjTechText] = useState('');
  const [projFeatText, setProjFeatText] = useState('');

  // Service editor state
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);
  const [srvBenefitsText, setSrvBenefitsText] = useState('');

  // Testimonial form state
  const [newTestimonial, setNewTestimonial] = useState({
    clientName: '',
    clientRole: '',
    organization: '',
    projectName: '',
    quote: '',
  });

  const notify = (msg: string) => {
    setActionError(null);
    setFlashMessage(msg);
    window.setTimeout(() => setFlashMessage(null), 4000);
  };

  const loadOverview = useCallback(async (activeToken: string) => {
    const data = await fetchAdminOverview(activeToken);
    setStats(data.stats);
    setInquiries(data.inquiries);
    setProjects(data.projects);
    setServices(data.services);
    setPricing(data.pricing);
    setContent(data.content);
    setTestimonials(data.testimonials);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const info = await fetchAdminStatus(token);
        if (!active) return;
        setStatusInfo(info);
        if (info.authenticated && token) {
          await loadOverview(token);
        }
      } catch (err) {
        if (active) setAuthError((err as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token, loadOverview]);

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const session = await bootstrapAdminPassword(password);
      setToken(session.token);
      setPassword('');
      setConfirmPassword('');
      await loadOverview(session.token);
      setStatusInfo({ configured: true, usesEnvPasscode: false, authenticated: true });
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const session = await loginAdmin(password);
      setToken(session.token);
      setPassword('');
      await loadOverview(session.token);
      setStatusInfo((prev) => (prev ? { ...prev, authenticated: true } : prev));
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await logoutAdmin(token);
    }
    setToken(null);
    setStats(null);
    setSelectedInquiry(null);
    setStatusInfo((prev) => (prev ? { ...prev, authenticated: false } : prev));
  };

  const refreshAll = async () => {
    if (!token) return;
    await loadOverview(token);
    await onSiteDataChanged();
  };

  // Inquiry Handlers
  const handleStatusChange = async (inq: InquiryItem, status: InquiryStatus) => {
    if (!token) return;
    try {
      const res = await updateInquiryRecord(token, inq.id, { status });
      setInquiries((prev) => prev.map((item) => (item.id === inq.id ? res.inquiry : item)));
      setStats(res.stats);
      if (selectedInquiry?.id === inq.id) {
        setSelectedInquiry(res.inquiry);
      }
      notify(`Updated ${inq.referenceId} status to ${status}.`);
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const handleSaveNote = async () => {
    if (!token || !selectedInquiry) return;
    try {
      const res = await updateInquiryRecord(token, selectedInquiry.id, { adminNote: inquiryNoteDraft });
      setInquiries((prev) => prev.map((item) => (item.id === selectedInquiry.id ? res.inquiry : item)));
      setSelectedInquiry(res.inquiry);
      notify('Internal note saved.');
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const handleDeleteInquiry = async (inq: InquiryItem) => {
    if (!token) return;
    try {
      const res = await deleteInquiryRecord(token, inq.id);
      setInquiries((prev) => prev.filter((item) => item.id !== inq.id));
      setStats(res.stats);
      if (selectedInquiry?.id === inq.id) setSelectedInquiry(null);
      notify(`Deleted inquiry ${inq.referenceId}.`);
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  // Project Handlers
  const openProjectEditor = (project?: ProjectItem) => {
    if (project) {
      setEditingProject({ ...project });
      setProjTechText(project.techStack.join(', '));
      setProjFeatText(project.features.join('\n'));
    } else {
      setEditingProject({
        title: '',
        subtitle: '',
        description: '',
        category: 'Business Websites',
        liveDemoUrl: '',
        githubUrl: '',
        featured: false,
        displayOrder: projects.length + 1,
        statusLabel: 'Project',
      });
      setProjTechText('');
      setProjFeatText('');
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !editingProject) return;
    const payload: Partial<ProjectItem> = {
      ...editingProject,
      techStack: projTechText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: projFeatText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editingProject.id) {
        await updateProjectRecord(token, editingProject.id, payload);
        notify('Project updated.');
      } else {
        await createProjectRecord(token, payload);
        notify('Project added.');
      }
      setEditingProject(null);
      await refreshAll();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!token) return;
    try {
      await deleteProjectRecord(token, id);
      notify('Project removed.');
      await refreshAll();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  // Service Handlers
  const openServiceEditor = (service?: ServiceItem) => {
    if (service) {
      setEditingService({ ...service });
      setSrvBenefitsText(service.benefits.join('\n'));
    } else {
      setEditingService({
        title: '',
        description: '',
        projectType: 'Business Website',
        iconKey: 'layers',
      });
      setSrvBenefitsText('');
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !editingService) return;
    const payload: Partial<ServiceItem> = {
      ...editingService,
      benefits: srvBenefitsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editingService.id) {
        await updateServiceRecord(token, editingService.id, payload);
        notify('Service updated.');
      } else {
        await createServiceRecord(token, payload);
        notify('Service added.');
      }
      setEditingService(null);
      await refreshAll();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!token) return;
    try {
      await deleteServiceRecord(token, id);
      notify('Service deleted.');
      await refreshAll();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  // Content & Pricing Save
  const handleSaveContentAndPricing = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !content) return;
    try {
      await saveSiteContent(token, content);
      await savePricingTiers(token, pricing);
      notify('Website content and pricing saved.');
      await onSiteDataChanged();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  // Testimonial Handlers
  const handleAddTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await createTestimonialRecord(token, newTestimonial);
      setNewTestimonial({ clientName: '', clientRole: '', organization: '', projectName: '', quote: '' });
      notify('Genuine testimonial published.');
      await refreshAll();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!token) return;
    try {
      await deleteTestimonialRecord(token, id);
      notify('Testimonial removed.');
      await refreshAll();
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#070D1C] px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none';

  const filteredInquiries =
    statusFilter === 'All' ? inquiries : inquiries.filter((i) => i.status === statusFilter);

  if (loading) {
    return (
      <main className="relative z-10 flex min-h-[70vh] items-center justify-center px-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">Loading Admin Portal...</p>
      </main>
    );
  }

  // First-Run Setup or Sign-In Screen
  if (!token || !statusInfo?.authenticated) {
    const needsSetup = statusInfo && !statusInfo.configured;
    return (
      <main className="relative z-10 mx-auto flex min-h-[78vh] max-w-md flex-col justify-center px-4 py-16">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer w-fit"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to TechWithAdi
        </button>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-7 shadow-xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950 dark:text-white">
            {needsSetup ? 'Set Up Admin Access' : 'Admin Sign In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {needsSetup
              ? 'Create a strong admin password (8+ characters) to secure your TechWithAdi dashboard. Once set, this first-run setup locks permanently.'
              : 'Enter your administrator password to manage inquiries, projects, services, and website content.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
            >
              {authError}
            </div>
          )}

          <form onSubmit={needsSetup ? handleBootstrap : handleLogin} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                {needsSetup ? 'Choose Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
              />
            </div>

            {needsSetup && (
              <div>
                <label htmlFor="admin-confirm" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Confirm Password
                </label>
                <input
                  id="admin-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  autoComplete="new-password"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white twa-gradient-btn cursor-pointer disabled:opacity-60"
            >
              {authBusy ? 'Please wait...' : needsSetup ? 'Claim Admin Password' : 'Sign In'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            View Live Website
          </button>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-300 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Real Database Statistics */}
      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Total Inquiries', value: stats.totalInquiries },
            { label: 'Pending', value: stats.pendingInquiries },
            { label: 'In Progress', value: stats.inProgressInquiries },
            { label: 'Completed', value: stats.completedInquiries },
            { label: 'Projects', value: stats.totalProjects },
            { label: 'Services', value: stats.totalServices },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-4"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {flashMessage && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{flashMessage}</span>
        </div>
      )}
      {actionError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {actionError}
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="mt-6 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900/90 p-1.5 w-fit"
      >
        {[
          { id: 'inquiries' as AdminTab, label: 'Inquiries', icon: Inbox },
          { id: 'projects' as AdminTab, label: 'Projects', icon: Layers },
          { id: 'services' as AdminTab, label: 'Services', icon: Settings },
          { id: 'content' as AdminTab, label: 'Content & Pricing', icon: Settings },
          { id: 'testimonials' as AdminTab, label: 'Testimonials', icon: MessageSquareQuote },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Inquiries */}
      {tab === 'inquiries' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', ...INQUIRY_STATUSES] as Array<InquiryStatus | 'All'>).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer border transition-colors ${
                  statusFilter === st
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredInquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                No inquiries found
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Real client project inquiries submitted through your homepage form will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Reference</th>
                    <th className="px-4 py-3 font-medium">Client</th>
                    <th className="px-4 py-3 font-medium">Project Type</th>
                    <th className="px-4 py-3 font-medium">Budget</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredInquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                      <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400 whitespace-nowrap tabular-nums">
                        {inq.referenceId}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-950 dark:text-white">{inq.fullName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{inq.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {inq.projectType}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {inq.budgetRange}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status for ${inq.fullName}`}
                          value={inq.status}
                          onChange={(e) => handleStatusChange(inq, e.target.value as InquiryStatus)}
                          className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#070D1C] px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
                        >
                          {INQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedInquiry(inq);
                            setInquiryNoteDraft(inq.adminNote || '');
                          }}
                          className="mr-3 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq)}
                          aria-label={`Delete inquiry ${inq.referenceId}`}
                          className="inline-flex items-center text-red-600 dark:text-red-400 hover:opacity-80 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Projects */}
      {tab === 'projects' && (
        <div className="mt-6 space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Configure PlacementPro links and manage real portfolio projects.
            </p>
            <button
              type="button"
              onClick={() => openProjectEditor()}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Project
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{proj.category}</span>
                    {proj.featured && <span className="font-medium text-blue-600 dark:text-blue-400">Featured</span>}
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {proj.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{proj.description}</p>
                </div>
                <div className="mt-4 flex items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => openProjectEditor(proj)}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Edit Project
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(proj.id)}
                    className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Services */}
      {tab === 'services' && (
        <div className="mt-6 space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Update service descriptions, benefits, and inquiry mappings.
            </p>
            <button
              type="button"
              onClick={() => openServiceEditor()}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Service
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-5"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">{srv.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">{srv.description}</p>
                </div>
                <div className="mt-4 flex items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => openServiceEditor(srv)}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(srv.id)}
                    className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Content & Pricing */}
      {tab === 'content' && content && (
        <form onSubmit={handleSaveContentAndPricing} className="mt-6 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Brand &amp; Contact Settings
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  WhatsApp Number (with country code, e.g. 919876543210)
                </label>
                <input
                  type="text"
                  value={content.whatsappNumber}
                  onChange={(e) => setContent({ ...content, whatsappNumber: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Email</label>
                <input
                  type="email"
                  value={content.email}
                  onChange={(e) => setContent({ ...content, email: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Availability Line</label>
                <input
                  type="text"
                  value={content.availabilityText}
                  onChange={(e) => setContent({ ...content, availabilityText: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Location</label>
                <input
                  type="text"
                  value={content.location}
                  onChange={(e) => setContent({ ...content, location: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Hero Subheading</label>
                <textarea
                  rows={2}
                  value={content.heroSubheading}
                  onChange={(e) => setContent({ ...content, heroSubheading: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">About Bio</label>
                <textarea
                  rows={3}
                  value={content.aboutBio}
                  onChange={(e) => setContent({ ...content, aboutBio: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Pricing Display Configuration
            </h2>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {pricing.map((tier, idx) => (
                <div key={tier.id} className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <input
                    type="text"
                    aria-label={`Tier ${idx + 1} name`}
                    value={tier.name}
                    onChange={(e) =>
                      setPricing((prev) => prev.map((t, i) => (i === idx ? { ...t, name: e.target.value } : t)))
                    }
                    className={inputClass}
                  />
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Display Price / Label</label>
                    <input
                      type="text"
                      value={tier.priceDisplay}
                      onChange={(e) =>
                        setPricing((prev) =>
                          prev.map((t, i) => (i === idx ? { ...t, priceDisplay: e.target.value } : t))
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
          >
            Save Content &amp; Pricing
          </button>
        </form>
      )}

      {/* TAB 5: Testimonials (Genuine only) */}
      {tab === 'testimonials' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleAddTestimonial}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                Add Genuine Client Testimonial
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                The public testimonials section remains hidden until genuine client feedback is added here.
              </p>
              <input
                type="text"
                required
                placeholder="Client Full Name"
                value={newTestimonial.clientName}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, clientName: e.target.value })}
                className={inputClass}
              />
              <input
                type="text"
                placeholder="Role (e.g., Founder)"
                value={newTestimonial.clientRole}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, clientRole: e.target.value })}
                className={inputClass}
              />
              <input
                type="text"
                placeholder="Business / Organization"
                value={newTestimonial.organization}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, organization: e.target.value })}
                className={inputClass}
              />
              <input
                type="text"
                placeholder="Project Built"
                value={newTestimonial.projectName}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, projectName: e.target.value })}
                className={inputClass}
              />
              <textarea
                rows={3}
                required
                placeholder="Exact client quote..."
                value={newTestimonial.quote}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                className={inputClass}
              />
              <button
                type="submit"
                className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white twa-gradient-btn cursor-pointer"
              >
                Publish Testimonial
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {testimonials.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No testimonials published yet. Add verified client feedback once available.
              </div>
            ) : (
              testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-5"
                >
                  <p className="text-sm text-slate-700 dark:text-slate-200">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      <strong className="text-slate-900 dark:text-white">{t.clientName}</strong>
                      {t.organization ? ` · ${t.organization}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteTestimonial(t.id)}
                      className="text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Inquiry Details Modal */}
      {selectedInquiry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedInquiry(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-blue-600 dark:text-blue-400">{selectedInquiry.referenceId}</p>
                <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  {selectedInquiry.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close inquiry details"
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <p><span className="text-slate-500">Email:</span> {selectedInquiry.email}</p>
              <p><span className="text-slate-500">WhatsApp:</span> {selectedInquiry.whatsappNumber}</p>
              <p><span className="text-slate-500">Business:</span> {selectedInquiry.businessName || '—'}</p>
              <p><span className="text-slate-500">Project:</span> {selectedInquiry.projectType}</p>
              <p><span className="text-slate-500">Budget:</span> {selectedInquiry.budgetRange}</p>
              <p><span className="text-slate-500">Deadline:</span> {selectedInquiry.expectedDeadline}</p>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
              <p className="text-xs font-semibold text-slate-500">Description</p>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {selectedInquiry.description}
              </p>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
              <label htmlFor="admin-note-box" className="text-xs font-semibold text-slate-500">
                Internal Note
              </label>
              <textarea
                id="admin-note-box"
                rows={2}
                value={inquiryNoteDraft}
                onChange={(e) => setInquiryNoteDraft(e.target.value)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={handleSaveNote}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-white twa-gradient-btn cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Project Editor Modal */}
      {editingProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setEditingProject(null)}
        >
          <form
            onSubmit={handleSaveProject}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              {editingProject.id ? 'Edit Project' : 'Add Project'}
            </h3>
            <input
              type="text"
              required
              placeholder="Project Title"
              value={editingProject.title || ''}
              onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
              className={inputClass}
            />
            <select
              value={editingProject.category || 'Business Websites'}
              onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value as ProjectCategory })}
              className={inputClass}
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              required
              placeholder="Project description"
              value={editingProject.description || ''}
              onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="Tech stack (comma separated: Python, Flask, MySQL)"
              value={projTechText}
              onChange={(e) => setProjTechText(e.target.value)}
              className={inputClass}
            />
            <textarea
              rows={3}
              placeholder="Key features (one per line)"
              value={projFeatText}
              onChange={(e) => setProjFeatText(e.target.value)}
              className={inputClass}
            />
            <input
              type="url"
              placeholder="Live Demo URL (optional, https://...)"
              value={editingProject.liveDemoUrl || ''}
              onChange={(e) => setEditingProject({ ...editingProject, liveDemoUrl: e.target.value })}
              className={inputClass}
            />
            <input
              type="url"
              placeholder="GitHub URL (optional, https://...)"
              value={editingProject.githubUrl || ''}
              onChange={(e) => setEditingProject({ ...editingProject, githubUrl: e.target.value })}
              className={inputClass}
            />
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={Boolean(editingProject.featured)}
                onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })}
              />
              Feature this project at the top
            </label>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg px-5 py-2 text-sm font-semibold text-white twa-gradient-btn cursor-pointer">
                Save Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Service Editor Modal */}
      {editingService && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setEditingService(null)}
        >
          <form
            onSubmit={handleSaveService}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1324] p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              {editingService.id ? 'Edit Service' : 'Add Service'}
            </h3>
            <input
              type="text"
              required
              placeholder="Service title"
              value={editingService.title || ''}
              onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
              className={inputClass}
            />
            <textarea
              rows={3}
              required
              placeholder="Service description"
              value={editingService.description || ''}
              onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
              className={inputClass}
            />
            <select
              value={editingService.projectType || 'Business Website'}
              onChange={(e) =>
                setEditingService({ ...editingService, projectType: e.target.value as InquiryProjectType })
              }
              className={inputClass}
            >
              {INQUIRY_PROJECT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              placeholder="Main benefits (one per line)"
              value={srvBenefitsText}
              onChange={(e) => setSrvBenefitsText(e.target.value)}
              className={inputClass}
            />
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg px-5 py-2 text-sm font-semibold text-white twa-gradient-btn cursor-pointer">
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
