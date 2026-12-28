import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  filterProjectsByCategory,
  isSafeHttpUrl,
  isWhatsAppConfigured,
  validateInquiryInput,
} from './validation';
import type { ProjectItem } from '../types';

test('isSafeHttpUrl permits http/https and rejects unsafe schemes', () => {
  assert.equal(isSafeHttpUrl('https://example.com'), true);
  assert.equal(isSafeHttpUrl('http://localhost:3000/demo'), true);
  assert.equal(isSafeHttpUrl(''), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('WhatsApp placeholder detection and URL builder work accurately', () => {
  assert.equal(isWhatsAppConfigured('YOUR_WHATSAPP_NUMBER'), false);
  assert.equal(buildWhatsAppUrl('YOUR_WHATSAPP_NUMBER'), null);
  assert.equal(isWhatsAppConfigured('+91 98765 43210'), true);
  const url = buildWhatsAppUrl('+91 98765 43210', 'Hello Aditya');
  assert.equal(url, 'https://wa.me/919876543210?text=Hello%20Aditya');
});

test('validateInquiryInput rejects invalid fields and honeypot spam', () => {
  const invalid = validateInquiryInput({
    fullName: 'A',
    email: 'not-an-email',
    whatsappNumber: '123',
    projectType: 'Business Website',
    budgetRange: 'Under ₹10,000',
    description: 'Too short',
    expectedDeadline: '',
    referenceWebsite: 'javascript:alert(1)',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.whatsappNumber);
  assert.ok(invalid.errors.description);
  assert.ok(invalid.errors.expectedDeadline);
  assert.ok(invalid.errors.referenceWebsite);

  const spam = validateInquiryInput({
    fullName: 'Bot User',
    email: 'bot@example.com',
    whatsappNumber: '+91 9876543210',
    projectType: 'Business Website',
    budgetRange: 'Under ₹10,000',
    description: 'Automated spam message trying to bypass the form.',
    expectedDeadline: 'Next week',
    websiteHoneypot: 'http://spam.example.com',
  });
  assert.equal(spam.valid, false);
  assert.equal(spam.isSpam, true);
});

test('validateInquiryInput accepts valid payload and sanitizes fields', () => {
  const result = validateInquiryInput(
    {
      fullName: '  Rohan Deshmukh  ',
      businessName: 'Deshmukh Studio',
      email: '  ROHAN@EXAMPLE.COM ',
      whatsappNumber: '+91 98765 43210',
      projectType: 'Business Website',
      budgetRange: '₹10,000 – ₹25,000',
      description: 'Looking for a modern responsive website for my architecture practice in Pune.',
      expectedDeadline: '4 weeks',
      referenceWebsite: 'https://example.com',
      formStartedAt: 1000,
    },
    { checkTiming: true, nowMs: 6000 }
  );
  assert.equal(result.valid, true);
  assert.equal(result.sanitized?.fullName, 'Rohan Deshmukh');
  assert.equal(result.sanitized?.email, 'rohan@example.com');
  assert.equal(result.sanitized?.referenceWebsite, 'https://example.com/');
});

test('filterProjectsByCategory keeps featured projects first and filters cleanly', () => {
  const items: ProjectItem[] = [
    {
      id: '2',
      title: 'Beta',
      subtitle: '',
      description: 'Second project',
      category: 'Business Websites',
      techStack: [],
      features: [],
      liveDemoUrl: '',
      githubUrl: '',
      featured: false,
      displayOrder: 1,
      statusLabel: '',
      createdAt: '',
      updatedAt: '',
    },
    {
      id: '1',
      title: 'PlacementPro',
      subtitle: '',
      description: 'Featured flagship',
      category: 'Web Applications',
      techStack: [],
      features: [],
      liveDemoUrl: '',
      githubUrl: '',
      featured: true,
      displayOrder: 2,
      statusLabel: '',
      createdAt: '',
      updatedAt: '',
    },
  ];
  const all = filterProjectsByCategory(items, 'All');
  assert.equal(all[0].id, '1');
  assert.equal(filterProjectsByCategory(items, 'Web Applications').length, 1);
  assert.equal(filterProjectsByCategory(items, 'E-commerce').length, 0);
});
