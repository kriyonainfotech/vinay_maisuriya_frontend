export const SERVICE_OPTIONS = [
  {
    value: 'Full-Stack Web Development',
    label: 'Full-Stack Web Development',
    description: 'React, Node.js, Express & MongoDB apps',
  },
  {
    value: 'UI/UX Architecture',
    label: 'UI/UX Architecture',
    description: 'Design systems, responsive layouts & micro-interactions',
  },
  {
    value: 'API & Database Design',
    label: 'API & Database Design',
    description: 'REST APIs, Mongoose schemas & query tuning',
  },
  {
    value: 'Performance & SEO Audit',
    label: 'Performance & SEO Audit',
    description: 'Core Web Vitals, accessibility & bundle optimization',
  },
  {
    value: 'Product Strategy Call',
    label: 'Product Strategy Call',
    description: 'MVP scoping, roadmap & technical architecture',
  },
];

export const MEETING_MODE_OPTIONS = [
  { value: 'Google Meet', label: 'Google Meet', description: 'Video call link via email' },
  { value: 'Zoom', label: 'Zoom', description: 'HD screen-share session' },
  { value: 'Phone Call', label: 'Phone Call', description: 'Direct voice discussion' },
  { value: 'In-Person', label: 'In-Person', description: 'Studio meeting by appointment' },
];

export const DURATION_OPTIONS = [
  { value: '30 mins', label: '30 mins', description: 'Quick discovery call' },
  { value: '45 mins', label: '45 mins', description: 'Standard consultation' },
  { value: '60 mins', label: '60 mins', description: 'Deep-dive architecture' },
  { value: '90 mins', label: '90 mins', description: 'Full technical workshop' },
];

export const STATUS_OPTIONS = [
  { value: 'Pending', label: 'Pending' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Cancelled', label: 'Cancelled' },
];

export const PROJECT_TYPE_OPTIONS = [
  { value: 'Business Website', label: 'Business Website', description: 'Marketing site or company portal' },
  { value: 'SaaS Dashboard', label: 'SaaS Dashboard', description: 'Multi-user web app with analytics' },
  { value: 'E-Commerce Store', label: 'E-Commerce Store', description: 'Catalog, cart & checkout flow' },
  { value: 'Custom API & Backend', label: 'Custom API & Backend', description: 'Express + MongoDB backend system' },
  { value: 'UI/UX Redesign', label: 'UI/UX Redesign', description: 'Modern responsive overhaul' },
];

export const BUDGET_OPTIONS = [
  { value: 'Under $1,000', label: 'Under $1,000', description: 'Landing page or small MVP' },
  { value: '$1,000 – $3,000', label: '$1,000 – $3,000', description: 'Full custom website' },
  { value: '$3,000 – $7,500', label: '$3,000 – $7,500', description: 'Full-stack web application' },
  { value: '$7,500+', label: '$7,500+', description: 'Enterprise platform & support' },
];

export const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '01:30 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
];

export const SERVICE_CARDS = [
  {
    id: 'fullstack',
    category: 'Engineering',
    title: 'Full-Stack Web Apps',
    summary:
      'Production-ready React frontends paired with scalable Node.js, Express, and MongoDB backends.',
    highlights: ['Clean REST APIs', 'Modular folder architecture', 'Responsive on every screen'],
  },
  {
    id: 'uiux',
    category: 'Design',
    title: 'Custom UI Systems',
    summary:
      'Hand-crafted interactive dropdowns, date & time pickers, smooth modals, and zero-clutter UX.',
    highlights: ['Accessible components', 'Smooth spring transitions', 'Consistent design tokens'],
  },
  {
    id: 'database',
    category: 'Architecture',
    title: 'Database & Cloud Readiness',
    summary:
      'Structured Mongoose schemas, validation pipelines, conflict checks, and clean deployment workflows.',
    highlights: ['Schema validation', 'Slot conflict prevention', 'Fast query indexing'],
  },
];
