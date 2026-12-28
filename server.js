// server.ts
import crypto2 from "node:crypto";
import dotenv from "dotenv";
import express from "express";
import fs2 from "node:fs";
import path2 from "node:path";

// server/auth.ts
import crypto from "node:crypto";
var SESSION_TTL_MS = 12 * 60 * 60 * 1e3;
var activeSessions = /* @__PURE__ */ new Map();
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith("scrypt:")) {
    return false;
  }
  const parts = storedHash.split(":");
  if (parts.length !== 3) return false;
  const [, salt, hexKey] = parts;
  if (!salt || !hexKey) return false;
  const expected = Buffer.from(hexKey, "hex");
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}
function verifyPasscodeConstantTime(input, expected) {
  if (!input || !expected) return false;
  const inputHash = crypto.createHash("sha256").update(input).digest();
  const expectedHash = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}
function createSession(nowMs = Date.now()) {
  pruneExpiredSessions(nowMs);
  const token = crypto.randomBytes(32).toString("hex");
  const record = {
    token,
    createdAt: nowMs,
    expiresAt: nowMs + SESSION_TTL_MS
  };
  activeSessions.set(token, record);
  return record;
}
function validateSessionToken(token, nowMs = Date.now()) {
  if (!token) return false;
  const record = activeSessions.get(token);
  if (!record) return false;
  if (nowMs >= record.expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}
function revokeSessionToken(token) {
  if (!token) return;
  activeSessions.delete(token);
}
function pruneExpiredSessions(nowMs = Date.now()) {
  for (const [token, record] of activeSessions.entries()) {
    if (nowMs >= record.expiresAt) {
      activeSessions.delete(token);
    }
  }
}
function extractBearerToken(authHeader) {
  if (!authHeader) return void 0;
  const match = authHeader.match(/^Bearer\s+([A-Za-z0-9._-]+)$/);
  return match ? match[1] : void 0;
}

// server/storage.ts
import fs from "node:fs";
import path from "node:path";
var DATA_DIR = path.resolve(process.cwd(), "data");
var DB_FILE = path.join(DATA_DIR, "techwithadu-db.json");
function getSeedDatabase() {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return {
    adminPasswordHash: null,
    content: {
      brandName: "TechWithAdi",
      tagline: "Turning Your Ideas Into Powerful Digital Experiences.",
      motto: "Your Vision. My Code. Our Creation.",
      ownerName: "Aditya Walke",
      professionalTitle: "Full Stack Web Developer | Python Developer | Java Developer | Freelance Website Developer",
      location: "Pune, Maharashtra, India",
      email: "Adityawalke97@gmail.com",
      linkedinUrl: "https://linkedin.com/in/aditya-walke-798769353",
      githubUrl: "https://github.com/adityawalke97-prog",
      whatsappNumber: "+91 8446170818",
      availabilityText: "Available for Freelance Projects",
      heroHeading: "Let's Build Something Amazing Together.",
      heroSubheading: "I help businesses, startups and individuals build modern, responsive and powerful websites that turn ideas into reality.",
      aboutHeading: "Meet The Developer Behind TechWithAdi",
      aboutBio: "Hi, I'm Aditya Walke, a Computer Science student and passionate Full Stack Developer from Pune, Maharashtra. I enjoy creating modern websites, web applications and technology solutions. I work with Python, Flask, Java, HTML, CSS, JavaScript and databases. My goal is to help businesses and individuals establish a strong digital presence through creative and functional websites.",
      educationDegree: "B.Sc. Computer Science",
      educationInstitution: "Dr. D. Y. Patil Arts, Commerce & Science College, Pimpri, Pune.",
      educationUniversity: "Savitribai Phule Pune University.",
      educationGraduation: "Expected Graduation: 2027.",
      contactHeading: "Have a Project in Mind? Let's Talk!"
    },
    projects: [
      {
        id: "proj-placementpro",
        title: "PLACEMENTPRO \u2013 Placement Training Portal",
        subtitle: "Full-Stack Student Placement Preparation & Training Platform",
        description: "PlacementPro is a student-focused placement preparation and training platform designed to help students improve their technical skills, prepare for interviews, practice coding and track their learning progress.",
        category: "Web Applications",
        techStack: ["Python", "Flask", "MySQL", "TiDB Cloud", "HTML", "CSS", "JavaScript", "Jinja Templates"],
        features: [
          "Student Dashboard",
          "Coding Practice Module",
          "Technical Coding Tests",
          "Mock Interview System",
          "Interview History",
          "MCQ Practice",
          "Subject-wise Learning Tracker",
          "Study Progress Tracking",
          "Student Leaderboard",
          "Feedback Center",
          "Placement Preparation Tools"
        ],
        liveDemoUrl: "",
        githubUrl: "",
        featured: true,
        displayOrder: 1,
        statusLabel: "Featured Flagship Project",
        createdAt: now,
        updatedAt: now
      }
    ],
    services: [
      {
        id: "srv-business",
        title: "Business Website Development",
        description: "Professional company websites crafted to establish trust, showcase services clearly, and convert visitors into inquiries.",
        benefits: ["Mobile-first responsive design", "Search-friendly structure", "Direct inquiry and WhatsApp flows"],
        projectType: "Business Website",
        iconKey: "building",
        displayOrder: 1
      },
      {
        id: "srv-portfolio",
        title: "Personal Portfolio Websites",
        description: "Tailored personal sites for developers, designers, creators, and freelancers who want a memorable online presence.",
        benefits: ["Focused project storytelling", "Fast page loading", "Simple contact integration"],
        projectType: "Portfolio Website",
        iconKey: "user",
        displayOrder: 2
      },
      {
        id: "srv-ecommerce",
        title: "E-commerce Websites",
        description: "Clean online storefronts built for local shops and growing brands to present products and accept customer orders smoothly.",
        benefits: ["Structured product catalogs", "Mobile-ready checkout flow", "Inventory-friendly backend setup"],
        projectType: "E-commerce Website",
        iconKey: "shopping-bag",
        displayOrder: 3
      },
      {
        id: "srv-landing",
        title: "Landing Page Development",
        description: "High-clarity campaign and product launch pages focused on guiding visitors toward a single action.",
        benefits: ["Sharp conversion hierarchy", "Clear CTA placement", "Validated lead capture forms"],
        projectType: "Landing Page",
        iconKey: "layout",
        displayOrder: 4
      },
      {
        id: "srv-webapp",
        title: "Custom Web Applications",
        description: "End-to-end web software with authentication, relational databases, REST APIs, and custom admin workflows.",
        benefits: ["Python Flask or full-stack architecture", "Secure backend API design", "Database-backed dashboards"],
        projectType: "Web Application",
        iconKey: "layers",
        displayOrder: 5
      },
      {
        id: "srv-redesign",
        title: "Website Redesign",
        description: "Modernize outdated websites with updated typography, mobile responsiveness, clearer messaging, and faster loading.",
        benefits: ["Refreshed visual system", "Improved mobile usability", "Preserved core content & links"],
        projectType: "Website Redesign",
        iconKey: "refresh",
        displayOrder: 6
      },
      {
        id: "srv-college",
        title: "College Project Development",
        description: "Structured academic web applications built cleanly with full source code, database schema, and walkthrough support.",
        benefits: ["Clean maintainable codebase", "Database & auth integration", "Clear project architecture"],
        projectType: "College Project",
        iconKey: "graduation",
        displayOrder: 7
      },
      {
        id: "srv-maintenance",
        title: "Website Maintenance",
        description: "Ongoing updates, bug fixes, content changes, and responsive polish to keep your existing website reliable.",
        benefits: ["Timely content & layout updates", "Bug & form troubleshooting", "Cross-device compatibility checks"],
        projectType: "Other",
        iconKey: "wrench",
        displayOrder: 8
      }
    ],
    pricing: [
      {
        id: "tier-starter",
        name: "Starter Website",
        audience: "For personal portfolios and small businesses",
        description: "A focused, responsive website to establish a credible online presence and start receiving client inquiries.",
        priceDisplay: "Request Custom Quote",
        deliverables: [
          "Responsive multi-section or landing design",
          "Contact form and WhatsApp button",
          "Basic on-page SEO setup",
          "Mobile and tablet optimization"
        ],
        recommended: false,
        projectType: "Portfolio Website"
      },
      {
        id: "tier-business",
        name: "Business Website",
        audience: "For growing businesses and professional brands",
        description: "A multi-page brand and lead-generation website built to showcase services, work, and direct customer inquiries.",
        priceDisplay: "Request Custom Quote",
        deliverables: [
          "Custom UI across key business pages",
          "Portfolio or service catalog structure",
          "Validated client inquiry capture",
          "SEO metadata, Open Graph & sitemap",
          "Dark/light theme support if needed"
        ],
        recommended: true,
        projectType: "Business Website"
      },
      {
        id: "tier-advanced",
        name: "Advanced Website",
        audience: "For custom web applications and advanced requirements",
        description: "Full-stack web software featuring backend APIs, database persistence, authentication, and an admin management panel.",
        priceDisplay: "Request Custom Quote",
        deliverables: [
          "Custom frontend & backend architecture",
          "Database schema & API integration",
          "Protected admin dashboard & CRUD tools",
          "E-commerce or portal-specific workflows",
          "Deployment readiness & walkthrough"
        ],
        recommended: false,
        projectType: "Web Application"
      }
    ],
    testimonials: [],
    inquiries: []
  };
}
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function readDatabase() {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const seed = getSeedDatabase();
    writeDatabase(seed);
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    const seed = getSeedDatabase();
    return {
      adminPasswordHash: typeof parsed.adminPasswordHash === "string" ? parsed.adminPasswordHash : null,
      content: { ...seed.content, ...parsed.content ?? {} },
      projects: Array.isArray(parsed.projects) ? parsed.projects : seed.projects,
      services: Array.isArray(parsed.services) ? parsed.services : seed.services,
      pricing: Array.isArray(parsed.pricing) ? parsed.pricing : seed.pricing,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : []
    };
  } catch {
    const seed = getSeedDatabase();
    writeDatabase(seed);
    return seed;
  }
}
function writeDatabase(db) {
  ensureDataDir();
  const tempPath = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tempPath, DB_FILE);
}
function getPublicPayload(db) {
  return {
    content: db.content,
    projects: [...db.projects].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.displayOrder - b.displayOrder;
    }),
    services: [...db.services].sort((a, b) => a.displayOrder - b.displayOrder),
    pricing: db.pricing,
    testimonials: db.testimonials
  };
}
function computeAdminStats(db) {
  let pendingInquiries = 0;
  let contactedInquiries = 0;
  let inProgressInquiries = 0;
  let completedInquiries = 0;
  for (const inq of db.inquiries) {
    if (inq.status === "Pending") pendingInquiries += 1;
    else if (inq.status === "Contacted") contactedInquiries += 1;
    else if (inq.status === "In Progress") inProgressInquiries += 1;
    else if (inq.status === "Completed") completedInquiries += 1;
  }
  return {
    totalInquiries: db.inquiries.length,
    pendingInquiries,
    contactedInquiries,
    inProgressInquiries,
    completedInquiries,
    totalProjects: db.projects.length,
    totalServices: db.services.length,
    totalTestimonials: db.testimonials.length
  };
}

// src/types/index.ts
var PROJECT_CATEGORIES = [
  "Business Websites",
  "Portfolio Websites",
  "Web Applications",
  "E-commerce",
  "Student Projects"
];
var INQUIRY_PROJECT_TYPES = [
  "Business Website",
  "Portfolio Website",
  "E-commerce Website",
  "Landing Page",
  "Web Application",
  "Website Redesign",
  "College Project",
  "Other"
];
var BUDGET_RANGES = [
  "Under \u20B910,000",
  "\u20B910,000 \u2013 \u20B925,000",
  "\u20B925,000 \u2013 \u20B950,000",
  "\u20B950,000 \u2013 \u20B91,00,000",
  "Above \u20B91,00,000",
  "Let\u2019s Discuss"
];

// src/utils/validation.ts
var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var PHONE_REGEX = /^[+\d][\d\s\-()]{6,20}$/;
function isSafeHttpUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function normalizeUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (!isSafeHttpUrl(trimmed)) return "";
  return new URL(trimmed).toString();
}
function normalizeWhatsAppNumber(raw) {
  return raw.replace(/[^\d]/g, "");
}
function validateInquiryInput(input, options) {
  if (input.websiteHoneypot && input.websiteHoneypot.trim().length > 0) {
    return { valid: false, errors: { form: "Submission rejected." }, isSpam: true };
  }
  if (options?.checkTiming && typeof input.formStartedAt === "number" && input.formStartedAt > 0) {
    const now = options.nowMs ?? Date.now();
    const elapsedMs = now - input.formStartedAt;
    if (elapsedMs >= 0 && elapsedMs < 1500) {
      return { valid: false, errors: { form: "Please take a moment before submitting your inquiry." }, isSpam: true };
    }
  }
  const errors = {};
  const fullName = (input.fullName ?? "").trim();
  const businessName = (input.businessName ?? "").trim();
  const email = (input.email ?? "").trim().toLowerCase();
  const whatsappNumber = (input.whatsappNumber ?? "").trim();
  const projectTypeRaw = (input.projectType ?? "").trim();
  const budgetRange = (input.budgetRange ?? "").trim();
  const description = (input.description ?? "").trim();
  const expectedDeadline = (input.expectedDeadline ?? "").trim();
  const referenceWebsite = (input.referenceWebsite ?? "").trim();
  if (fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  } else if (fullName.length > 100) {
    errors.fullName = "Full name must be under 100 characters.";
  }
  if (businessName.length > 120) {
    errors.businessName = "Business or company name must be under 120 characters.";
  }
  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = "Please enter a valid email address.";
  }
  const digits = normalizeWhatsAppNumber(whatsappNumber);
  if (!whatsappNumber) {
    errors.whatsappNumber = "Please enter your WhatsApp or phone number.";
  } else if (!PHONE_REGEX.test(whatsappNumber) || digits.length < 8 || digits.length > 15) {
    errors.whatsappNumber = "Please enter a valid phone or WhatsApp number with country code if outside India.";
  }
  if (!INQUIRY_PROJECT_TYPES.includes(projectTypeRaw)) {
    errors.projectType = "Please choose a valid project type.";
  }
  if (!budgetRange || !BUDGET_RANGES.includes(budgetRange)) {
    errors.budgetRange = "Please select an estimated budget range.";
  }
  if (description.length < 20) {
    errors.description = "Please describe your project in at least 20 characters.";
  } else if (description.length > 2500) {
    errors.description = "Project description must be under 2,500 characters.";
  }
  if (!expectedDeadline) {
    errors.expectedDeadline = "Please share your expected deadline or timeline.";
  } else if (expectedDeadline.length > 80) {
    errors.expectedDeadline = "Expected deadline must be under 80 characters.";
  }
  if (referenceWebsite && !isSafeHttpUrl(referenceWebsite)) {
    errors.referenceWebsite = "Please enter a valid http:// or https:// website URL.";
  } else if (referenceWebsite.length > 300) {
    errors.referenceWebsite = "Reference URL must be under 300 characters.";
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
      projectType: projectTypeRaw,
      budgetRange,
      description,
      expectedDeadline,
      referenceWebsite: referenceWebsite ? normalizeUrl(referenceWebsite) : ""
    }
  };
}
function generateInquiryReferenceId(existingCount, nowMs = Date.now()) {
  const year = new Date(nowMs).getFullYear();
  const suffix = String(existingCount + 1).padStart(4, "0");
  const token = (nowMs % 1e3).toString(36).toUpperCase().padStart(2, "0");
  return `TWA-${year}-${suffix}${token}`;
}

// server.ts
dotenv.config();
var app = express();
var PORT = Number(process.env.PORT || 3e3);
var isProd = process.env.NODE_ENV === "production";
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "256kb" }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
function createRateLimiter(maxRequests, windowMs) {
  const buckets = /* @__PURE__ */ new Map();
  return (req, res, next) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || now >= existing.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (existing.count >= maxRequests) {
      return res.status(429).json({ error: "Too many requests. Please try again in a few minutes." });
    }
    existing.count += 1;
    return next();
  };
}
var inquiryLimiter = createRateLimiter(8, 15 * 60 * 1e3);
var authLimiter = createRateLimiter(12, 15 * 60 * 1e3);
function getConfiguredEnvPasscode() {
  const raw = process.env.ADMIN_PASSCODE;
  return typeof raw === "string" ? raw.trim() : "";
}
function isAdminAuthenticated(req) {
  const token = extractBearerToken(req.headers.authorization);
  return validateSessionToken(token);
}
function requireAdmin(req, res, next) {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Unauthorized. Please sign in to the Admin Dashboard." });
  }
  return next();
}
function cleanString(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}
function cleanStringArray(value, maxItems, maxLength) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => cleanString(item, maxLength)).filter(Boolean).slice(0, maxItems);
}
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.get("/api/site", (_req, res) => {
  const db = readDatabase();
  res.json(getPublicPayload(db));
});
app.post("/api/inquiries", inquiryLimiter, (req, res) => {
  const result = validateInquiryInput(req.body ?? {}, { checkTiming: true });
  if (!result.valid || !result.sanitized) {
    return res.status(400).json({
      error: result.isSpam ? result.errors.form || "Unable to accept this submission." : "Please review the highlighted fields and try again.",
      errors: result.errors
    });
  }
  const db = readDatabase();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const referenceId = generateInquiryReferenceId(db.inquiries.length);
  const newInquiry = {
    id: crypto2.randomUUID(),
    referenceId,
    ...result.sanitized,
    status: "Pending",
    adminNote: "",
    createdAt: now,
    updatedAt: now
  };
  db.inquiries.unshift(newInquiry);
  writeDatabase(db);
  return res.status(201).json({
    referenceId: newInquiry.referenceId,
    fullName: newInquiry.fullName,
    projectType: newInquiry.projectType,
    budgetRange: newInquiry.budgetRange,
    createdAt: newInquiry.createdAt
  });
});
app.get("/api/admin/status", (req, res) => {
  const envPasscode = getConfiguredEnvPasscode();
  const db = readDatabase();
  const configured = envPasscode.length > 0 || Boolean(db.adminPasswordHash);
  res.json({
    configured,
    usesEnvPasscode: envPasscode.length > 0,
    authenticated: isAdminAuthenticated(req)
  });
});
app.post("/api/admin/bootstrap", authLimiter, (req, res) => {
  const envPasscode = getConfiguredEnvPasscode();
  if (envPasscode.length > 0) {
    return res.status(409).json({
      error: "Admin passcode is already managed by server configuration. Please sign in."
    });
  }
  const db = readDatabase();
  if (db.adminPasswordHash) {
    return res.status(409).json({
      error: "Admin password has already been claimed. Please sign in."
    });
  }
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: "Choose a strong password between 8 and 128 characters." });
  }
  db.adminPasswordHash = hashPassword(password);
  writeDatabase(db);
  const session = createSession();
  return res.status(201).json({
    token: session.token,
    expiresAt: session.expiresAt
  });
});
app.post("/api/admin/login", authLimiter, (req, res) => {
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!password) {
    return res.status(400).json({ error: "Please enter your admin password." });
  }
  const envPasscode = getConfiguredEnvPasscode();
  const db = readDatabase();
  let valid = false;
  if (envPasscode.length > 0) {
    valid = verifyPasscodeConstantTime(password, envPasscode);
  } else if (db.adminPasswordHash) {
    valid = verifyPassword(password, db.adminPasswordHash);
  } else {
    return res.status(409).json({ error: "No admin password configured yet. Please complete first-time setup." });
  }
  if (!valid) {
    return res.status(401).json({ error: "Incorrect password. Please try again." });
  }
  const session = createSession();
  return res.json({
    token: session.token,
    expiresAt: session.expiresAt
  });
});
app.post("/api/admin/logout", (req, res) => {
  const token = extractBearerToken(req.headers.authorization);
  revokeSessionToken(token);
  res.json({ success: true });
});
app.get("/api/admin/overview", requireAdmin, (_req, res) => {
  const db = readDatabase();
  res.json({
    stats: computeAdminStats(db),
    inquiries: db.inquiries,
    projects: [...db.projects].sort((a, b) => a.displayOrder - b.displayOrder),
    services: [...db.services].sort((a, b) => a.displayOrder - b.displayOrder),
    pricing: db.pricing,
    testimonials: db.testimonials,
    content: db.content
  });
});
var VALID_INQUIRY_STATUSES = ["Pending", "Contacted", "In Progress", "Completed"];
app.patch("/api/admin/inquiries/:id", requireAdmin, (req, res) => {
  const db = readDatabase();
  const inquiry = db.inquiries.find((item) => item.id === req.params.id);
  if (!inquiry) {
    return res.status(404).json({ error: "Inquiry not found." });
  }
  if (req.body?.status !== void 0) {
    const status = String(req.body.status);
    if (!VALID_INQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid inquiry status." });
    }
    inquiry.status = status;
  }
  if (req.body?.adminNote !== void 0) {
    inquiry.adminNote = cleanString(req.body.adminNote, 1e3);
  }
  inquiry.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  writeDatabase(db);
  return res.json({ inquiry, stats: computeAdminStats(db) });
});
app.delete("/api/admin/inquiries/:id", requireAdmin, (req, res) => {
  const db = readDatabase();
  const before = db.inquiries.length;
  db.inquiries = db.inquiries.filter((item) => item.id !== req.params.id);
  if (db.inquiries.length === before) {
    return res.status(404).json({ error: "Inquiry not found." });
  }
  writeDatabase(db);
  return res.json({ success: true, stats: computeAdminStats(db) });
});
app.post("/api/admin/projects", requireAdmin, (req, res) => {
  const title = cleanString(req.body?.title, 120);
  const subtitle = cleanString(req.body?.subtitle, 160);
  const description = cleanString(req.body?.description, 1500);
  const category = String(req.body?.category ?? "");
  const liveDemoRaw = cleanString(req.body?.liveDemoUrl, 300);
  const githubRaw = cleanString(req.body?.githubUrl, 300);
  if (title.length < 2 || description.length < 15) {
    return res.status(400).json({ error: "Project title and a clear description (15+ chars) are required." });
  }
  if (!PROJECT_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Select a valid project category." });
  }
  if (liveDemoRaw && !isSafeHttpUrl(liveDemoRaw) || githubRaw && !isSafeHttpUrl(githubRaw)) {
    return res.status(400).json({ error: "Project URLs must start with http:// or https://." });
  }
  const db = readDatabase();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const project = {
    id: `proj-${crypto2.randomUUID().slice(0, 8)}`,
    title,
    subtitle: subtitle || `${category} Project`,
    description,
    category,
    techStack: cleanStringArray(req.body?.techStack, 16, 40),
    features: cleanStringArray(req.body?.features, 20, 90),
    liveDemoUrl: liveDemoRaw ? normalizeUrl(liveDemoRaw) : "",
    githubUrl: githubRaw ? normalizeUrl(githubRaw) : "",
    featured: Boolean(req.body?.featured),
    displayOrder: Number.isFinite(Number(req.body?.displayOrder)) ? Number(req.body.displayOrder) : db.projects.length + 1,
    statusLabel: cleanString(req.body?.statusLabel, 60) || (req.body?.featured ? "Featured Project" : "Project"),
    createdAt: now,
    updatedAt: now
  };
  db.projects.push(project);
  writeDatabase(db);
  return res.status(201).json({ project, stats: computeAdminStats(db) });
});
app.put("/api/admin/projects/:id", requireAdmin, (req, res) => {
  const db = readDatabase();
  const index = db.projects.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Project not found." });
  }
  const title = cleanString(req.body?.title, 120);
  const description = cleanString(req.body?.description, 1500);
  const category = String(req.body?.category ?? "");
  const liveDemoRaw = cleanString(req.body?.liveDemoUrl, 300);
  const githubRaw = cleanString(req.body?.githubUrl, 300);
  if (title.length < 2 || description.length < 15) {
    return res.status(400).json({ error: "Project title and description (15+ chars) are required." });
  }
  if (!PROJECT_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Select a valid project category." });
  }
  if (liveDemoRaw && !isSafeHttpUrl(liveDemoRaw) || githubRaw && !isSafeHttpUrl(githubRaw)) {
    return res.status(400).json({ error: "Project URLs must start with http:// or https://." });
  }
  const existing = db.projects[index];
  const updated = {
    ...existing,
    title,
    subtitle: cleanString(req.body?.subtitle, 160) || existing.subtitle,
    description,
    category,
    techStack: cleanStringArray(req.body?.techStack, 16, 40),
    features: cleanStringArray(req.body?.features, 20, 90),
    liveDemoUrl: liveDemoRaw ? normalizeUrl(liveDemoRaw) : "",
    githubUrl: githubRaw ? normalizeUrl(githubRaw) : "",
    featured: Boolean(req.body?.featured),
    displayOrder: Number.isFinite(Number(req.body?.displayOrder)) ? Number(req.body.displayOrder) : existing.displayOrder,
    statusLabel: cleanString(req.body?.statusLabel, 60) || existing.statusLabel,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.projects[index] = updated;
  writeDatabase(db);
  return res.json({ project: updated, stats: computeAdminStats(db) });
});
app.delete("/api/admin/projects/:id", requireAdmin, (req, res) => {
  const db = readDatabase();
  const before = db.projects.length;
  db.projects = db.projects.filter((item) => item.id !== req.params.id);
  if (db.projects.length === before) {
    return res.status(404).json({ error: "Project not found." });
  }
  writeDatabase(db);
  return res.json({ success: true, stats: computeAdminStats(db) });
});
app.post("/api/admin/services", requireAdmin, (req, res) => {
  const title = cleanString(req.body?.title, 100);
  const description = cleanString(req.body?.description, 600);
  const projectType = String(req.body?.projectType ?? "Other");
  if (title.length < 2 || description.length < 10) {
    return res.status(400).json({ error: "Service title and description are required." });
  }
  if (!INQUIRY_PROJECT_TYPES.includes(projectType)) {
    return res.status(400).json({ error: "Select a valid project type." });
  }
  const db = readDatabase();
  const service = {
    id: `srv-${crypto2.randomUUID().slice(0, 8)}`,
    title,
    description,
    benefits: cleanStringArray(req.body?.benefits, 6, 100),
    projectType,
    iconKey: cleanString(req.body?.iconKey, 30) || "layers",
    displayOrder: db.services.length + 1
  };
  db.services.push(service);
  writeDatabase(db);
  return res.status(201).json({ service, stats: computeAdminStats(db) });
});
app.put("/api/admin/services/:id", requireAdmin, (req, res) => {
  const db = readDatabase();
  const index = db.services.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Service not found." });
  }
  const title = cleanString(req.body?.title, 100);
  const description = cleanString(req.body?.description, 600);
  const projectType = String(req.body?.projectType ?? db.services[index].projectType);
  if (title.length < 2 || description.length < 10) {
    return res.status(400).json({ error: "Service title and description are required." });
  }
  if (!INQUIRY_PROJECT_TYPES.includes(projectType)) {
    return res.status(400).json({ error: "Select a valid project type." });
  }
  const updated = {
    ...db.services[index],
    title,
    description,
    benefits: cleanStringArray(req.body?.benefits, 6, 100),
    projectType,
    iconKey: cleanString(req.body?.iconKey, 30) || db.services[index].iconKey
  };
  db.services[index] = updated;
  writeDatabase(db);
  return res.json({ service: updated });
});
app.delete("/api/admin/services/:id", requireAdmin, (req, res) => {
  const db = readDatabase();
  const before = db.services.length;
  db.services = db.services.filter((item) => item.id !== req.params.id);
  if (db.services.length === before) {
    return res.status(404).json({ error: "Service not found." });
  }
  writeDatabase(db);
  return res.json({ success: true, stats: computeAdminStats(db) });
});
app.put("/api/admin/pricing", requireAdmin, (req, res) => {
  if (!Array.isArray(req.body?.pricing) || req.body.pricing.length === 0) {
    return res.status(400).json({ error: "Provide at least one pricing tier." });
  }
  const db = readDatabase();
  const sanitized = req.body.pricing.slice(0, 6).map((tier, idx) => ({
    id: cleanString(tier.id, 40) || `tier-${idx + 1}`,
    name: cleanString(tier.name, 60) || `Tier ${idx + 1}`,
    audience: cleanString(tier.audience, 120),
    description: cleanString(tier.description, 320),
    priceDisplay: cleanString(tier.priceDisplay, 60) || "Request Custom Quote",
    deliverables: cleanStringArray(tier.deliverables, 10, 120),
    recommended: Boolean(tier.recommended),
    projectType: INQUIRY_PROJECT_TYPES.includes(tier.projectType) ? tier.projectType : "Business Website"
  }));
  db.pricing = sanitized;
  writeDatabase(db);
  return res.json({ pricing: db.pricing });
});
app.put("/api/admin/content", requireAdmin, (req, res) => {
  const incoming = req.body ?? {};
  const linkedinRaw = cleanString(incoming.linkedinUrl, 250);
  const githubRaw = cleanString(incoming.githubUrl, 250);
  if (linkedinRaw && !isSafeHttpUrl(linkedinRaw) || githubRaw && !isSafeHttpUrl(githubRaw)) {
    return res.status(400).json({ error: "Social links must use http:// or https:// URLs." });
  }
  const db = readDatabase();
  const updated = {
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
    whatsappNumber: cleanString(incoming.whatsappNumber, 40) || "+91 8446170818",
    availabilityText: cleanString(incoming.availabilityText, 80) || db.content.availabilityText,
    heroHeading: cleanString(incoming.heroHeading, 120) || db.content.heroHeading,
    heroSubheading: cleanString(incoming.heroSubheading, 280) || db.content.heroSubheading,
    aboutHeading: cleanString(incoming.aboutHeading, 120) || db.content.aboutHeading,
    aboutBio: cleanString(incoming.aboutBio, 1200) || db.content.aboutBio,
    educationDegree: cleanString(incoming.educationDegree, 120) || db.content.educationDegree,
    educationInstitution: cleanString(incoming.educationInstitution, 160) || db.content.educationInstitution,
    educationUniversity: cleanString(incoming.educationUniversity, 140) || db.content.educationUniversity,
    educationGraduation: cleanString(incoming.educationGraduation, 80) || db.content.educationGraduation,
    contactHeading: cleanString(incoming.contactHeading, 120) || db.content.contactHeading
  };
  db.content = updated;
  writeDatabase(db);
  return res.json({ content: updated });
});
app.post("/api/admin/testimonials", requireAdmin, (req, res) => {
  const clientName = cleanString(req.body?.clientName, 80);
  const quote = cleanString(req.body?.quote, 600);
  if (clientName.length < 2 || quote.length < 15) {
    return res.status(400).json({ error: "Client name and a genuine quote (15+ chars) are required." });
  }
  const db = readDatabase();
  const testimonial = {
    id: `tst-${crypto2.randomUUID().slice(0, 8)}`,
    clientName,
    clientRole: cleanString(req.body?.clientRole, 80),
    organization: cleanString(req.body?.organization, 100),
    quote,
    projectName: cleanString(req.body?.projectName, 100),
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.testimonials.unshift(testimonial);
  writeDatabase(db);
  return res.status(201).json({ testimonial, stats: computeAdminStats(db) });
});
app.delete("/api/admin/testimonials/:id", requireAdmin, (req, res) => {
  const db = readDatabase();
  const before = db.testimonials.length;
  db.testimonials = db.testimonials.filter((item) => item.id !== req.params.id);
  if (db.testimonials.length === before) {
    return res.status(404).json({ error: "Testimonial not found." });
  }
  writeDatabase(db);
  return res.json({ success: true, stats: computeAdminStats(db) });
});
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});
app.get("/sitemap.xml", (req, res) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");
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
  res.setHeader("Content-Type", "application/xml");
  res.send(xml);
});
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path2.join(distDir, "index.html");
      if (fs2.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build output not found.");
      }
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TechWithAdi server running on http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start TechWithAdi server:", err);
  process.exit(1);
});
