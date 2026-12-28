export type InquiryStatus = 'Pending' | 'Contacted' | 'In Progress' | 'Completed';

export type ProjectCategory =
  | 'Business Websites'
  | 'Portfolio Websites'
  | 'Web Applications'
  | 'E-commerce'
  | 'Student Projects';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Business Websites',
  'Portfolio Websites',
  'Web Applications',
  'E-commerce',
  'Student Projects',
];

export const INQUIRY_PROJECT_TYPES = [
  'Business Website',
  'Portfolio Website',
  'E-commerce Website',
  'Landing Page',
  'Web Application',
  'Website Redesign',
  'College Project',
  'Other',
] as const;

export type InquiryProjectType = (typeof INQUIRY_PROJECT_TYPES)[number];

export const BUDGET_RANGES = [
  'Under ₹10,000',
  '₹10,000 – ₹25,000',
  '₹25,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  'Above ₹1,00,000',
  'Let’s Discuss',
] as const;

export interface SiteContent {
  brandName: string;
  tagline: string;
  motto: string;
  ownerName: string;
  professionalTitle: string;
  location: string;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  whatsappNumber: string;
  availabilityText: string;
  heroHeading: string;
  heroSubheading: string;
  aboutHeading: string;
  aboutBio: string;
  educationDegree: string;
  educationInstitution: string;
  educationUniversity: string;
  educationGraduation: string;
  contactHeading: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: ProjectCategory;
  techStack: string[];
  features: string[];
  liveDemoUrl: string;
  githubUrl: string;
  featured: boolean;
  displayOrder: number;
  statusLabel: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  benefits: string[];
  projectType: InquiryProjectType;
  iconKey: string;
  displayOrder: number;
}

export interface PricingTier {
  id: string;
  name: string;
  audience: string;
  description: string;
  priceDisplay: string;
  deliverables: string[];
  recommended: boolean;
  projectType: InquiryProjectType;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  clientRole: string;
  organization: string;
  quote: string;
  projectName: string;
  createdAt: string;
}

export interface InquiryItem {
  id: string;
  referenceId: string;
  fullName: string;
  businessName: string;
  email: string;
  whatsappNumber: string;
  projectType: InquiryProjectType;
  budgetRange: string;
  description: string;
  expectedDeadline: string;
  referenceWebsite: string;
  status: InquiryStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalInquiries: number;
  pendingInquiries: number;
  contactedInquiries: number;
  inProgressInquiries: number;
  completedInquiries: number;
  totalProjects: number;
  totalServices: number;
  totalTestimonials: number;
}

export interface PublicSitePayload {
  content: SiteContent;
  projects: ProjectItem[];
  services: ServiceItem[];
  pricing: PricingTier[];
  testimonials: TestimonialItem[];
}
