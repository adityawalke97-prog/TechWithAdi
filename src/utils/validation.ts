import {
  BUDGET_RANGES,
  INQUIRY_PROJECT_TYPES,
  type InquiryProjectType,
  type ProjectCategory,
  type ProjectItem,
} from '../types';

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Aditya, I visited your TechWithAdi portfolio. I am interested in getting a website developed. Can we discuss my project?';

export interface InquiryFormInput {
  fullName: string;
  businessName?: string;
  email: string;
  whatsappNumber: string;
  projectType: string;
  budgetRange: string;
  description: string;
  expectedDeadline: string;
  referenceWebsite?: string;
  websiteHoneypot?: string;
  formStartedAt?: number;
}

export interface SanitizedInquiryInput {
  fullName: string;
  businessName: string;
  email: string;
  whatsappNumber: string;
  projectType: InquiryProjectType;
  budgetRange: string;
  description: string;
  expectedDeadline: string;
  referenceWebsite: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: SanitizedInquiryInput;
  isSpam?: boolean;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d][\d\s\-()]{6,20}$/;

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (!isSafeHttpUrl(trimmed)) return '';
  return new URL(trimmed).toString();
}

export function normalizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function isWhatsAppConfigured(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toUpperCase().includes('YOUR_WHATSAPP_NUMBER')) {
    return false;
  }
  const digits = normalizeWhatsAppNumber(trimmed);
  return digits.length >= 10 && digits.length <= 15;
}

export function buildWhatsAppUrl(rawNumber: string, message: string = DEFAULT_WHATSAPP_MESSAGE): string | null {
  if (!isWhatsAppConfigured(rawNumber)) {
    return null;
  }
  const digits = normalizeWhatsAppNumber(rawNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function validateInquiryInput(
  input: InquiryFormInput,
  options?: { checkTiming?: boolean; nowMs?: number }
): InquiryValidationResult {
  if (input.websiteHoneypot && input.websiteHoneypot.trim().length > 0) {
    return { valid: false, errors: { form: 'Submission rejected.' }, isSpam: true };
  }

  if (options?.checkTiming && typeof input.formStartedAt === 'number' && input.formStartedAt > 0) {
    const now = options.nowMs ?? Date.now();
    const elapsedMs = now - input.formStartedAt;
    if (elapsedMs >= 0 && elapsedMs < 1500) {
      return { valid: false, errors: { form: 'Please take a moment before submitting your inquiry.' }, isSpam: true };
    }
  }

  const errors: Record<string, string> = {};
  const fullName = (input.fullName ?? '').trim();
  const businessName = (input.businessName ?? '').trim();
  const email = (input.email ?? '').trim().toLowerCase();
  const whatsappNumber = (input.whatsappNumber ?? '').trim();
  const projectTypeRaw = (input.projectType ?? '').trim();
  const budgetRange = (input.budgetRange ?? '').trim();
  const description = (input.description ?? '').trim();
  const expectedDeadline = (input.expectedDeadline ?? '').trim();
  const referenceWebsite = (input.referenceWebsite ?? '').trim();

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  } else if (fullName.length > 100) {
    errors.fullName = 'Full name must be under 100 characters.';
  }

  if (businessName.length > 120) {
    errors.businessName = 'Business or company name must be under 120 characters.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = 'Please enter a valid email address.';
  }

  const digits = normalizeWhatsAppNumber(whatsappNumber);
  if (!whatsappNumber) {
    errors.whatsappNumber = 'Please enter your WhatsApp or phone number.';
  } else if (!PHONE_REGEX.test(whatsappNumber) || digits.length < 8 || digits.length > 15) {
    errors.whatsappNumber = 'Please enter a valid phone or WhatsApp number with country code if outside India.';
  }

  if (!INQUIRY_PROJECT_TYPES.includes(projectTypeRaw as InquiryProjectType)) {
    errors.projectType = 'Please choose a valid project type.';
  }

  if (!budgetRange || !(BUDGET_RANGES as readonly string[]).includes(budgetRange)) {
    errors.budgetRange = 'Please select an estimated budget range.';
  }

  if (description.length < 20) {
    errors.description = 'Please describe your project in at least 20 characters.';
  } else if (description.length > 2500) {
    errors.description = 'Project description must be under 2,500 characters.';
  }

  if (!expectedDeadline) {
    errors.expectedDeadline = 'Please share your expected deadline or timeline.';
  } else if (expectedDeadline.length > 80) {
    errors.expectedDeadline = 'Expected deadline must be under 80 characters.';
  }

  if (referenceWebsite && !isSafeHttpUrl(referenceWebsite)) {
    errors.referenceWebsite = 'Please enter a valid http:// or https:// website URL.';
  } else if (referenceWebsite.length > 300) {
    errors.referenceWebsite = 'Reference URL must be under 300 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      fullName,
      businessName,
      email,
      whatsappNumber,
      projectType: projectTypeRaw as InquiryProjectType,
      budgetRange,
      description,
      expectedDeadline,
      referenceWebsite: referenceWebsite ? normalizeUrl(referenceWebsite) : '',
    },
  };
}

export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: ProjectCategory | 'All'
): ProjectItem[] {
  const sorted = [...projects].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });
  if (category === 'All') {
    return sorted;
  }
  return sorted.filter((project) => project.category === category);
}

export function formatInquiryWhatsAppSummary(
  fullName: string,
  projectType: string,
  budgetRange: string,
  referenceId: string
): string {
  return `Hello Aditya, I just submitted an inquiry on TechWithAdi (Ref: ${referenceId}). My name is ${fullName} and I'm interested in a ${projectType} (Budget: ${budgetRange}). Can we discuss the details?`;
}

export function generateInquiryReferenceId(existingCount: number, nowMs: number = Date.now()): string {
  const year = new Date(nowMs).getFullYear();
  const suffix = String(existingCount + 1).padStart(4, '0');
  const token = (nowMs % 1000).toString(36).toUpperCase().padStart(2, '0');
  return `TWA-${year}-${suffix}${token}`;
}
