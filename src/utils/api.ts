import type {
  AdminStats,
  InquiryItem,
  InquiryStatus,
  PricingTier,
  ProjectItem,
  PublicSitePayload,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from '../types';
import type { InquiryFormInput } from './validation';

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error((data as { error?: string }).error || 'Request failed. Please try again.') as Error & {
      status?: number;
      fieldErrors?: Record<string, string>;
    };
    err.status = response.status;
    err.fieldErrors = (data as { errors?: Record<string, string> }).errors;
    throw err;
  }
  return data as T;
}

export async function fetchPublicSite(): Promise<PublicSitePayload> {
  const res = await fetch('/api/site', { headers: { Accept: 'application/json' } });
  return parseJsonOrThrow<PublicSitePayload>(res);
}

export interface InquirySubmissionResponse {
  referenceId: string;
  fullName: string;
  projectType: string;
  budgetRange: string;
  createdAt: string;
}

export async function submitInquiry(payload: InquiryFormInput): Promise<InquirySubmissionResponse> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<InquirySubmissionResponse>(res);
}

export interface AdminStatusResponse {
  configured: boolean;
  usesEnvPasscode: boolean;
  authenticated: boolean;
}

export async function fetchAdminStatus(token: string | null): Promise<AdminStatusResponse> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch('/api/admin/status', { headers });
  return parseJsonOrThrow<AdminStatusResponse>(res);
}

export async function bootstrapAdminPassword(password: string): Promise<{ token: string; expiresAt: number }> {
  const res = await fetch('/api/admin/bootstrap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonOrThrow<{ token: string; expiresAt: number }>(res);
}

export async function loginAdmin(password: string): Promise<{ token: string; expiresAt: number }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonOrThrow<{ token: string; expiresAt: number }>(res);
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export interface AdminOverviewPayload {
  stats: AdminStats;
  inquiries: InquiryItem[];
  projects: ProjectItem[];
  services: ServiceItem[];
  pricing: PricingTier[];
  testimonials: TestimonialItem[];
  content: SiteContent;
}

function authHeaders(token: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchAdminOverview(token: string): Promise<AdminOverviewPayload> {
  const res = await fetch('/api/admin/overview', {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });
  return parseJsonOrThrow<AdminOverviewPayload>(res);
}

export async function updateInquiryRecord(
  token: string,
  id: string,
  patch: { status?: InquiryStatus; adminNote?: string }
): Promise<{ inquiry: InquiryItem; stats: AdminStats }> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  return parseJsonOrThrow(res);
}

export async function deleteInquiryRecord(token: string, id: string): Promise<{ stats: AdminStats }> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}

export async function createProjectRecord(
  token: string,
  payload: Partial<ProjectItem>
): Promise<{ project: ProjectItem; stats: AdminStats }> {
  const res = await fetch('/api/admin/projects', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function updateProjectRecord(
  token: string,
  id: string,
  payload: Partial<ProjectItem>
): Promise<{ project: ProjectItem; stats: AdminStats }> {
  const res = await fetch(`/api/admin/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function deleteProjectRecord(token: string, id: string): Promise<{ stats: AdminStats }> {
  const res = await fetch(`/api/admin/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}

export async function createServiceRecord(
  token: string,
  payload: Partial<ServiceItem>
): Promise<{ service: ServiceItem; stats: AdminStats }> {
  const res = await fetch('/api/admin/services', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function updateServiceRecord(
  token: string,
  id: string,
  payload: Partial<ServiceItem>
): Promise<{ service: ServiceItem }> {
  const res = await fetch(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function deleteServiceRecord(token: string, id: string): Promise<{ stats: AdminStats }> {
  const res = await fetch(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}

export async function savePricingTiers(token: string, pricing: PricingTier[]): Promise<{ pricing: PricingTier[] }> {
  const res = await fetch('/api/admin/pricing', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ pricing }),
  });
  return parseJsonOrThrow(res);
}

export async function saveSiteContent(token: string, content: SiteContent): Promise<{ content: SiteContent }> {
  const res = await fetch('/api/admin/content', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(content),
  });
  return parseJsonOrThrow(res);
}

export async function createTestimonialRecord(
  token: string,
  payload: Omit<TestimonialItem, 'id' | 'createdAt'>
): Promise<{ testimonial: TestimonialItem; stats: AdminStats }> {
  const res = await fetch('/api/admin/testimonials', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function deleteTestimonialRecord(token: string, id: string): Promise<{ stats: AdminStats }> {
  const res = await fetch(`/api/admin/testimonials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}
