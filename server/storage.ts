import fs from 'node:fs';
import path from 'node:path';
import type {
  AdminStats,
  InquiryItem,
  PricingTier,
  ProjectItem,
  PublicSitePayload,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from '../src/types';

export interface DatabaseSchema {
  adminPasswordHash: string | null;
  content: SiteContent;
  projects: ProjectItem[];
  services: ServiceItem[];
  pricing: PricingTier[];
  testimonials: TestimonialItem[];
  inquiries: InquiryItem[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'techwithadu-db.json');

export function getSeedDatabase(): DatabaseSchema {
  const now = new Date().toISOString();
  return {
    adminPasswordHash: null,
    content: {
      brandName: 'TechWithAdi',
      tagline: 'Turning Your Ideas Into Powerful Digital Experiences.',
      motto: 'Your Vision. My Code. Our Creation.',
      ownerName: 'Aditya Walke',
      professionalTitle: 'Full Stack Web Developer | Python Developer | Java Developer | Freelance Website Developer',
      location: 'Pune, Maharashtra, India',
      email: 'Adityawalke97@gmail.com',
      linkedinUrl: 'https://linkedin.com/in/aditya-walke-798769353',
      githubUrl: 'https://github.com/adityawalke97-prog',
      whatsappNumber: '+91 8446170818',
      availabilityText: 'Available for Freelance Projects',
      heroHeading: "Let's Build Something Amazing Together.",
      heroSubheading:
        'I help businesses, startups and individuals build modern, responsive and powerful websites that turn ideas into reality.',
      aboutHeading: 'Meet The Developer Behind TechWithAdi',
      aboutBio:
        "Hi, I'm Aditya Walke, a Computer Science student and passionate Full Stack Developer from Pune, Maharashtra. I enjoy creating modern websites, web applications and technology solutions. I work with Python, Flask, Java, HTML, CSS, JavaScript and databases. My goal is to help businesses and individuals establish a strong digital presence through creative and functional websites.",
      educationDegree: 'B.Sc. Computer Science',
      educationInstitution: 'Dr. D. Y. Patil Arts, Commerce & Science College, Pimpri, Pune.',
      educationUniversity: 'Savitribai Phule Pune University.',
      educationGraduation: 'Expected Graduation: 2027.',
      contactHeading: "Have a Project in Mind? Let's Talk!",
    },
    projects: [
      {
        id: 'proj-placementpro',
        title: 'PLACEMENTPRO – Placement Training Portal',
        subtitle: 'Full-Stack Student Placement Preparation & Training Platform',
        description:
          'PlacementPro is a student-focused placement preparation and training platform designed to help students improve their technical skills, prepare for interviews, practice coding and track their learning progress.',
        category: 'Web Applications',
        techStack: ['Python', 'Flask', 'MySQL', 'TiDB Cloud', 'HTML', 'CSS', 'JavaScript', 'Jinja Templates'],
        features: [
          'Student Dashboard',
          'Coding Practice Module',
          'Technical Coding Tests',
          'Mock Interview System',
          'Interview History',
          'MCQ Practice',
          'Subject-wise Learning Tracker',
          'Study Progress Tracking',
          'Student Leaderboard',
          'Feedback Center',
          'Placement Preparation Tools',
        ],
        liveDemoUrl: '',
        githubUrl: '',
        featured: true,
        displayOrder: 1,
        statusLabel: 'Featured Flagship Project',
        createdAt: now,
        updatedAt: now,
      },
    ],
    services: [
      {
        id: 'srv-business',
        title: 'Business Website Development',
        description:
          'Professional company websites crafted to establish trust, showcase services clearly, and convert visitors into inquiries.',
        benefits: ['Mobile-first responsive design', 'Search-friendly structure', 'Direct inquiry and WhatsApp flows'],
        projectType: 'Business Website',
        iconKey: 'building',
        displayOrder: 1,
      },
      {
        id: 'srv-portfolio',
        title: 'Personal Portfolio Websites',
        description:
          'Tailored personal sites for developers, designers, creators, and freelancers who want a memorable online presence.',
        benefits: ['Focused project storytelling', 'Fast page loading', 'Simple contact integration'],
        projectType: 'Portfolio Website',
        iconKey: 'user',
        displayOrder: 2,
      },
      {
        id: 'srv-ecommerce',
        title: 'E-commerce Websites',
        description:
          'Clean online storefronts built for local shops and growing brands to present products and accept customer orders smoothly.',
        benefits: ['Structured product catalogs', 'Mobile-ready checkout flow', 'Inventory-friendly backend setup'],
        projectType: 'E-commerce Website',
        iconKey: 'shopping-bag',
        displayOrder: 3,
      },
      {
        id: 'srv-landing',
        title: 'Landing Page Development',
        description:
          'High-clarity campaign and product launch pages focused on guiding visitors toward a single action.',
        benefits: ['Sharp conversion hierarchy', 'Clear CTA placement', 'Validated lead capture forms'],
        projectType: 'Landing Page',
        iconKey: 'layout',
        displayOrder: 4,
      },
      {
        id: 'srv-webapp',
        title: 'Custom Web Applications',
        description:
          'End-to-end web software with authentication, relational databases, REST APIs, and custom admin workflows.',
        benefits: ['Python Flask or full-stack architecture', 'Secure backend API design', 'Database-backed dashboards'],
        projectType: 'Web Application',
        iconKey: 'layers',
        displayOrder: 5,
      },
      {
        id: 'srv-redesign',
        title: 'Website Redesign',
        description:
          'Modernize outdated websites with updated typography, mobile responsiveness, clearer messaging, and faster loading.',
        benefits: ['Refreshed visual system', 'Improved mobile usability', 'Preserved core content & links'],
        projectType: 'Website Redesign',
        iconKey: 'refresh',
        displayOrder: 6,
      },
      {
        id: 'srv-college',
        title: 'College Project Development',
        description:
          'Structured academic web applications built cleanly with full source code, database schema, and walkthrough support.',
        benefits: ['Clean maintainable codebase', 'Database & auth integration', 'Clear project architecture'],
        projectType: 'College Project',
        iconKey: 'graduation',
        displayOrder: 7,
      },
      {
        id: 'srv-maintenance',
        title: 'Website Maintenance',
        description:
          'Ongoing updates, bug fixes, content changes, and responsive polish to keep your existing website reliable.',
        benefits: ['Timely content & layout updates', 'Bug & form troubleshooting', 'Cross-device compatibility checks'],
        projectType: 'Other',
        iconKey: 'wrench',
        displayOrder: 8,
      },
    ],
    pricing: [
      {
        id: 'tier-starter',
        name: 'Starter Website',
        audience: 'For personal portfolios and small businesses',
        description: 'A focused, responsive website to establish a credible online presence and start receiving client inquiries.',
        priceDisplay: 'Request Custom Quote',
        deliverables: [
          'Responsive multi-section or landing design',
          'Contact form and WhatsApp button',
          'Basic on-page SEO setup',
          'Mobile and tablet optimization',
        ],
        recommended: false,
        projectType: 'Portfolio Website',
      },
      {
        id: 'tier-business',
        name: 'Business Website',
        audience: 'For growing businesses and professional brands',
        description: 'A multi-page brand and lead-generation website built to showcase services, work, and direct customer inquiries.',
        priceDisplay: 'Request Custom Quote',
        deliverables: [
          'Custom UI across key business pages',
          'Portfolio or service catalog structure',
          'Validated client inquiry capture',
          'SEO metadata, Open Graph & sitemap',
          'Dark/light theme support if needed',
        ],
        recommended: true,
        projectType: 'Business Website',
      },
      {
        id: 'tier-advanced',
        name: 'Advanced Website',
        audience: 'For custom web applications and advanced requirements',
        description: 'Full-stack web software featuring backend APIs, database persistence, authentication, and an admin management panel.',
        priceDisplay: 'Request Custom Quote',
        deliverables: [
          'Custom frontend & backend architecture',
          'Database schema & API integration',
          'Protected admin dashboard & CRUD tools',
          'E-commerce or portal-specific workflows',
          'Deployment readiness & walkthrough',
        ],
        recommended: false,
        projectType: 'Web Application',
      },
    ],
    testimonials: [],
    inquiries: [],
  };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDatabase(): DatabaseSchema {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const seed = getSeedDatabase();
    writeDatabase(seed);
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const seed = getSeedDatabase();
    return {
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      content: { ...seed.content, ...(parsed.content ?? {}) },
      projects: Array.isArray(parsed.projects) ? parsed.projects : seed.projects,
      services: Array.isArray(parsed.services) ? parsed.services : seed.services,
      pricing: Array.isArray(parsed.pricing) ? parsed.pricing : seed.pricing,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
    };
  } catch {
    const seed = getSeedDatabase();
    writeDatabase(seed);
    return seed;
  }
}

export function writeDatabase(db: DatabaseSchema): void {
  ensureDataDir();
  const tempPath = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_FILE);
}

export function getPublicPayload(db: DatabaseSchema): PublicSitePayload {
  return {
    content: db.content,
    projects: [...db.projects].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.displayOrder - b.displayOrder;
    }),
    services: [...db.services].sort((a, b) => a.displayOrder - b.displayOrder),
    pricing: db.pricing,
    testimonials: db.testimonials,
  };
}

export function computeAdminStats(db: DatabaseSchema): AdminStats {
  let pendingInquiries = 0;
  let contactedInquiries = 0;
  let inProgressInquiries = 0;
  let completedInquiries = 0;

  for (const inq of db.inquiries) {
    if (inq.status === 'Pending') pendingInquiries += 1;
    else if (inq.status === 'Contacted') contactedInquiries += 1;
    else if (inq.status === 'In Progress') inProgressInquiries += 1;
    else if (inq.status === 'Completed') completedInquiries += 1;
  }

  return {
    totalInquiries: db.inquiries.length,
    pendingInquiries,
    contactedInquiries,
    inProgressInquiries,
    completedInquiries,
    totalProjects: db.projects.length,
    totalServices: db.services.length,
    totalTestimonials: db.testimonials.length,
  };
}
