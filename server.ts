import crypto from 'node:crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  createSession,
  extractBearerToken,
  hashPassword,
  revokeSessionToken,
  validateSessionToken,
  verifyPasscodeConstantTime,
  verifyPassword,
} from './server/auth.ts';
import { computeAdminStats, getPublicPayload, readDatabase, writeDatabase } from './server/storage.ts';
import {
  INQUIRY_PROJECT_TYPES,
  PROJECT_CATEGORIES,
  type InquiryProjectType,
  type InquiryStatus,
  type PricingTier,
  type ProjectCategory,
  type ProjectItem,
  type ServiceItem,
  type SiteContent,
  type TestimonialItem,
} from './src/types/index.ts';
import {
  generateInquiryReferenceId,
  isSafeHttpUrl,
  normalizeUrl,
  validateInquiryInput,
} from './src/utils/validation.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '256kb' }));

// Basic security headers (avoid X-Frame-Options because AI Studio previews in an iframe)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple per-IP in-memory rate limiter
function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || now >= existing.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (existing.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' });
    }
    existing.count += 1;
    return next();
  };
}

const inquiryLimiter = createRateLimiter(8, 15 * 60 * 1000);
const authLimiter = createRateLimiter(12, 15 * 60 * 1000);

function getConfiguredEnvPasscode(): string {
  const raw = process.env.ADMIN_PASSCODE;
  return typeof raw === 'string' ? raw.trim() : '';
}

function isAdminAuthenticated(req: Request): boolean {
  const token = extractBearerToken(req.headers.authorization);
  return validateSessionToken(token);
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Dashboard.' });
  }
  return next();
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function cleanStringArray(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanString(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

// ---------- Public Endpoints ----------

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/site', (_req, res) => {
  const db = readDatabase();
  res.json(getPublicPayload(db));
});

app.post('/api/inquiries', inquiryLimiter, (req, res) => {
  const result = validateInquiryInput(req.body ?? {}, { checkTiming: true });
  if (!result.valid || !result.sanitized) {
    return res.status(400).json({
      error: result.isSpam
        ? result.errors.form || 'Unable to accept this submission.'
        : 'Please review the highlighted fields and try again.',
      errors: result.errors,
    });
  }

  const db = readDatabase();
  const now = new Date().toISOString();
  const referenceId = generateInquiryReferenceId(db.inquiries.length);
  const newInquiry = {
    id: crypto.randomUUID(),
    referenceId,
    ...result.sanitized,
    status: 'Pending' as InquiryStatus,
    adminNote: '',
    createdAt: now,
    updatedAt: now,
  };

  db.inquiries.unshift(newInquiry);
  writeDatabase(db);

  return res.status(201).json({
    referenceId: newInquiry.referenceId,
    fullName: newInquiry.fullName,
    projectType: newInquiry.projectType,
    budgetRange: newInquiry.budgetRange,
    createdAt: newInquiry.createdAt,
  });
});

// ---------- Admin Auth Endpoints ----------

app.get('/api/admin/status', (req, res) => {
  const envPasscode = getConfiguredEnvPasscode();
  const db = readDatabase();
  const configured = envPasscode.length > 0 || Boolean(db.adminPasswordHash);
  res.json({
    configured,
    usesEnvPasscode: envPasscode.length > 0,
    authenticated: isAdminAuthenticated(req),
  });
});

app.post('/api/admin/bootstrap', authLimiter, (req, res) => {
  const envPasscode = getConfiguredEnvPasscode();
  if (envPasscode.length > 0) {
    return res.status(409).json({
      error: 'Admin passcode is already managed by server configuration. Please sign in.',
    });
  }

  const db = readDatabase();
  if (db.adminPasswordHash) {
    return res.status(409).json({
      error: 'Admin password has already been claimed. Please sign in.',
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Choose a strong password between 8 and 128 characters.' });
  }

  db.adminPasswordHash = hashPassword(password);
  writeDatabase(db);

  const session = createSession();
  return res.status(201).json({
    token: session.token,
    expiresAt: session.expiresAt,
  });
});

app.post('/api/admin/login', authLimiter, (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    return res.status(400).json({ error: 'Please enter your admin password.' });
  }

  const envPasscode = getConfiguredEnvPasscode();
  const db = readDatabase();

  let valid = false;
  if (envPasscode.length > 0) {
    valid = verifyPasscodeConstantTime(password, envPasscode);
  } else if (db.adminPasswordHash) {
    valid = verifyPassword(password, db.adminPasswordHash);
  } else {
    return res.status(409).json({ error: 'No admin password configured yet. Please complete first-time setup.' });
  }

  if (!valid) {
    return res.status(401).json({ error: 'Incorrect password. Please try again.' });
  }

  const session = createSession();
  return res.json({
    token: session.token,
    expiresAt: session.expiresAt,
  });
});

app.post('/api/admin/logout', (req, res) => {
  const token = extractBearerToken(req.headers.authorization);
  revokeSessionToken(token);
  res.json({ success: true });
});

// ---------- Protected Admin Endpoints ----------

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const db = readDatabase();
  res.json({
    stats: computeAdminStats(db),
    inquiries: db.inquiries,
    projects: [...db.projects].sort((a, b) => a.displayOrder - b.displayOrder),
    services: [...db.services].sort((a, b) => a.displayOrder - b.displayOrder),
    pricing: db.pricing,
    testimonials: db.testimonials,
    content: db.content,
  });
});

const VALID_INQUIRY_STATUSES: InquiryStatus[] = ['Pending', 'Contacted', 'In Progress', 'Completed'];

app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const db = readDatabase();
  const inquiry = db.inquiries.find((item) => item.id === req.params.id);
  if (!inquiry) {
    return res.status(404).json({ error: 'Inquiry not found.' });
  }

  if (req.body?.status !== undefined) {
    const status = String(req.body.status) as InquiryStatus;
    if (!VALID_INQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid inquiry status.' });
    }
    inquiry.status = status;
  }

  if (req.body?.adminNote !== undefined) {
    inquiry.adminNote = cleanString(req.body.adminNote, 1000);
  }

  inquiry.updatedAt = new Date().toISOString();
  writeDatabase(db);
  return res.json({ inquiry, stats: computeAdminStats(db) });
});

app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const db = readDatabase();
  const before = db.inquiries.length;
  db.inquiries = db.inquiries.filter((item) => item.id !== req.params.id);
  if (db.inquiries.length === before) {
    return res.status(404).json({ error: 'Inquiry not found.' });
  }
  writeDatabase(db);
  return res.json({ success: true, stats: computeAdminStats(db) });
});

app.post('/api/admin/projects', requireAdmin, (req, res) => {
  const title = cleanString(req.body?.title, 120);
  const subtitle = cleanString(req.body?.subtitle, 160);
  const description = cleanString(req.body?.description, 1500);
  const category = String(req.body?.category ?? '') as ProjectCategory;
  const liveDemoRaw = cleanString(req.body?.liveDemoUrl, 300);
  const githubRaw = cleanString(req.body?.githubUrl, 300);

  if (title.length < 2 || description.length < 15) {
    return res.status(400).json({ error: 'Project title and a clear description (15+ chars) are required.' });
  }
  if (!PROJECT_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: 'Select a valid project category.' });
  }
  if ((liveDemoRaw && !isSafeHttpUrl(liveDemoRaw)) || (githubRaw && !isSafeHttpUrl(githubRaw))) {
    return res.status(400).json({ error: 'Project URLs must start with http:// or https://.' });
  }

  const db = readDatabase();
  const now = new Date().toISOString();
  const project: ProjectItem = {
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    title,
    subtitle: subtitle || `${category} Project`,
    description,
    category,
    techStack: cleanStringArray(req.body?.techStack, 16, 40),
    features: cleanStringArray(req.body?.features, 20, 90),
    liveDemoUrl: liveDemoRaw ? normalizeUrl(liveDemoRaw) : '',
    githubUrl: githubRaw ? normalizeUrl(githubRaw) : '',
    featured: Boolean(req.body?.featured),
    displayOrder: Number.isFinite(Number(req.body?.displayOrder))
      ? Number(req.body.displayOrder)
      : db.projects.length + 1,
    statusLabel: cleanString(req.body?.statusLabel, 60) || (req.body?.featured ? 'Featured Project' : 'Project'),
    createdAt: now,
    updatedAt: now,
  };

  db.projects.push(project);
  writeDatabase(db);
  return res.status(201).json({ project, stats: computeAdminStats(db) });
});

app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
  const db = readDatabase();
  const index = db.projects.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Project not found.' });
  }

  const title = cleanString(req.body?.title, 120);
  const description = cleanString(req.body?.description, 1500);
  const category = String(req.body?.category ?? '') as ProjectCategory;
  const liveDemoRaw = cleanString(req.body?.liveDemoUrl, 300);
  const githubRaw = cleanString(req.body?.githubUrl, 300);

  if (title.length < 2 || description.length < 15) {
    return res.status(400).json({ error: 'Project title and description (15+ chars) are required.' });
  }
  if (!PROJECT_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: 'Select a valid project category.' });
  }
  if ((liveDemoRaw && !isSafeHttpUrl(liveDemoRaw)) || (githubRaw && !isSafeHttpUrl(githubRaw))) {
    return res.status(400).json({ error: 'Project URLs must start with http:// or https://.' });
  }

  const existing = db.projects[index];
  const updated: ProjectItem = {
    ...existing,
    title,
    subtitle: cleanString(req.body?.subtitle, 160) || existing.subtitle,
    description,
    category,
    techStack: cleanStringArray(req.body?.techStack, 16, 40),
    features: cleanStringArray(req.body?.features, 20, 90),
    liveDemoUrl: liveDemoRaw ? normalizeUrl(liveDemoRaw) : '',
    githubUrl: githubRaw ? normalizeUrl(githubRaw) : '',
    featured: Boolean(req.body?.featured),
    displayOrder: Number.isFinite(Number(req.body?.displayOrder))
      ? Number(req.body.displayOrder)
      : existing.displayOrder,
    statusLabel: cleanString(req.body?.statusLabel, 60) || existing.statusLabel,
    updatedAt: new Date().toISOString(),
  };

  db.projects[index] = updated;
  writeDatabase(db);
  return res.json({ project: updated, stats: computeAdminStats(db) });
});

app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
  const db = readDatabase();
  const before = db.projects.length;
  db.projects = db.projects.filter((item) => item.id !== req.params.id);
  if (db.projects.length === before) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  writeDatabase(db);
  return res.json({ success: true, stats: computeAdminStats(db) });
});

app.post('/api/admin/services', requireAdmin, (req, res) => {
  const title = cleanString(req.body?.title, 100);
  const description = cleanString(req.body?.description, 600);
  const projectType = String(req.body?.projectType ?? 'Other') as InquiryProjectType;

  if (title.length < 2 || description.length < 10) {
    return res.status(400).json({ error: 'Service title and description are required.' });
  }
  if (!INQUIRY_PROJECT_TYPES.includes(projectType)) {
    return res.status(400).json({ error: 'Select a valid project type.' });
  }

  const db = readDatabase();
  const service: ServiceItem = {
    id: `srv-${crypto.randomUUID().slice(0, 8)}`,
    title,
    description,
    benefits: cleanStringArray(req.body?.benefits, 6, 100),
    projectType,
    iconKey: cleanString(req.body?.iconKey, 30) || 'layers',
    displayOrder: db.services.length + 1,
  };
  db.services.push(service);
  writeDatabase(db);
  return res.status(201).json({ service, stats: computeAdminStats(db) });
});

app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
  const db = readDatabase();
  const index = db.services.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Service not found.' });
  }
  const title = cleanString(req.body?.title, 100);
  const description = cleanString(req.body?.description, 600);
  const projectType = String(req.body?.projectType ?? db.services[index].projectType) as InquiryProjectType;

  if (title.length < 2 || description.length < 10) {
    return res.status(400).json({ error: 'Service title and description are required.' });
  }
  if (!INQUIRY_PROJECT_TYPES.includes(projectType)) {
    return res.status(400).json({ error: 'Select a valid project type.' });
  }

  const updated: ServiceItem = {
    ...db.services[index],
    title,
    description,
    benefits: cleanStringArray(req.body?.benefits, 6, 100),
    projectType,
    iconKey: cleanString(req.body?.iconKey, 30) || db.services[index].iconKey,
  };
  db.services[index] = updated;
  writeDatabase(db);
  return res.json({ service: updated });
});

app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
  const db = readDatabase();
  const before = db.services.length;
  db.services = db.services.filter((item) => item.id !== req.params.id);
  if (db.services.length === before) {
    return res.status(404).json({ error: 'Service not found.' });
  }
  writeDatabase(db);
  return res.json({ success: true, stats: computeAdminStats(db) });
});

app.put('/api/admin/pricing', requireAdmin, (req, res) => {
  if (!Array.isArray(req.body?.pricing) || req.body.pricing.length === 0) {
    return res.status(400).json({ error: 'Provide at least one pricing tier.' });
  }
  const db = readDatabase();
  const sanitized: PricingTier[] = req.body.pricing.slice(0, 6).map((tier: Partial<PricingTier>, idx: number) => ({
    id: cleanString(tier.id, 40) || `tier-${idx + 1}`,
    name: cleanString(tier.name, 60) || `Tier ${idx + 1}`,
    audience: cleanString(tier.audience, 120),
    description: cleanString(tier.description, 320),
    priceDisplay: cleanString(tier.priceDisplay, 60) || 'Request Custom Quote',
    deliverables: cleanStringArray(tier.deliverables, 10, 120),
    recommended: Boolean(tier.recommended),
    projectType: INQUIRY_PROJECT_TYPES.includes(tier.projectType as InquiryProjectType)
      ? (tier.projectType as InquiryProjectType)
      : 'Business Website',
  }));
  db.pricing = sanitized;
  writeDatabase(db);
  return res.json({ pricing: db.pricing });
});

app.put('/api/admin/content', requireAdmin, (req, res) => {
  const incoming = req.body ?? {};
  const linkedinRaw = cleanString(incoming.linkedinUrl, 250);
  const githubRaw = cleanString(incoming.githubUrl, 250);
  if ((linkedinRaw && !isSafeHttpUrl(linkedinRaw)) || (githubRaw && !isSafeHttpUrl(githubRaw))) {
    return res.status(400).json({ error: 'Social links must use http:// or https:// URLs.' });
  }

  const db = readDatabase();
  const updated: SiteContent = {
    ...db.content,
    brandName: cleanString(incoming.brandName, 40) || db.content.brandName,
    tagline: cleanString(incoming.tagline, 160) || db.content.tagline,
    motto: cleanString(incoming.motto, 120) || db.content.motto,
    ownerName: cleanString(incoming.ownerName, 80) || db.content.ownerName,
    professionalTitle: cleanString(incoming.professionalTitle, 180) || db.content.professionalTitle,
    location: cleanString(incoming.location, 100) || db.content.location,
    email: cleanString(incoming.email, 160) || db.content.email,
    linkedinUrl: linkedinRaw ? normalizeUrl(linkedinRaw) : db.content.linkedinUrl,
    githubUrl: githubRaw ? normalizeUrl(githubRaw) : db.content.githubUrl,
    whatsappNumber: cleanString(incoming.whatsappNumber, 40) || '+91 8446170818',
    availabilityText: cleanString(incoming.availabilityText, 80) || db.content.availabilityText,
    heroHeading: cleanString(incoming.heroHeading, 120) || db.content.heroHeading,
    heroSubheading: cleanString(incoming.heroSubheading, 280) || db.content.heroSubheading,
    aboutHeading: cleanString(incoming.aboutHeading, 120) || db.content.aboutHeading,
    aboutBio: cleanString(incoming.aboutBio, 1200) || db.content.aboutBio,
    educationDegree: cleanString(incoming.educationDegree, 120) || db.content.educationDegree,
    educationInstitution: cleanString(incoming.educationInstitution, 160) || db.content.educationInstitution,
    educationUniversity: cleanString(incoming.educationUniversity, 140) || db.content.educationUniversity,
    educationGraduation: cleanString(incoming.educationGraduation, 80) || db.content.educationGraduation,
    contactHeading: cleanString(incoming.contactHeading, 120) || db.content.contactHeading,
  };
  db.content = updated;
  writeDatabase(db);
  return res.json({ content: updated });
});

app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
  const clientName = cleanString(req.body?.clientName, 80);
  const quote = cleanString(req.body?.quote, 600);
  if (clientName.length < 2 || quote.length < 15) {
    return res.status(400).json({ error: 'Client name and a genuine quote (15+ chars) are required.' });
  }
  const db = readDatabase();
  const testimonial: TestimonialItem = {
    id: `tst-${crypto.randomUUID().slice(0, 8)}`,
    clientName,
    clientRole: cleanString(req.body?.clientRole, 80),
    organization: cleanString(req.body?.organization, 100),
    quote,
    projectName: cleanString(req.body?.projectName, 100),
    createdAt: new Date().toISOString(),
  };
  db.testimonials.unshift(testimonial);
  writeDatabase(db);
  return res.status(201).json({ testimonial, stats: computeAdminStats(db) });
});

app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
  const db = readDatabase();
  const before = db.testimonials.length;
  db.testimonials = db.testimonials.filter((item) => item.id !== req.params.id);
  if (db.testimonials.length === before) {
    return res.status(404).json({ error: 'Testimonial not found.' });
  }
  writeDatabase(db);
  return res.json({ success: true, stats: computeAdminStats(db) });
});

// Unknown API routes return JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Dynamic sitemap when APP_URL is set
app.get('/sitemap.xml', (req, res) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/privacy</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>${baseUrl}/terms</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>`;
  res.setHeader('Content-Type', 'application/xml');
  res.send(xml);
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TechWithAdi server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TechWithAdi server:', err);
  process.exit(1);
});
