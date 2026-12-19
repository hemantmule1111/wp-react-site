// Options for the enquiry form on /contact.
// Edit the lists below to change what visitors can pick.
export const serviceCategories = [
  {
    key: 'web',
    title: 'Web & Apps',
    gradient: 'from-violet-600 to-fuchsia-500',
    services: [
      { icon: '🌐', title: 'Website Development' },
      { icon: '🧩', title: 'Web Application Development' },
      { icon: '📱', title: 'Mobile App Development' },
      { icon: '🛒', title: 'E-commerce Development' },
      { icon: '🖥️', title: 'Desktop Application Development' },
    ],
  },
  {
    key: 'enterprise',
    title: 'Business Software',
    gradient: 'from-fuchsia-500 to-orange-400',
    services: [
      { icon: '🛠️', title: 'Custom Software Development' },
      { icon: '🏢', title: 'ERP Software Development' },
      { icon: '🤝', title: 'CRM Software Development' },
    ],
  },
  {
    key: 'design',
    title: 'Design & Integration',
    gradient: 'from-sky-500 to-violet-500',
    services: [
      { icon: '🎨', title: 'UI/UX Design & Development' },
      { icon: '🔌', title: 'API Development & Integration' },
      { icon: '💳', title: 'Payment Gateway Integration' },
    ],
  },
  {
    key: 'quality',
    title: 'Quality & Support',
    gradient: 'from-emerald-500 to-sky-500',
    services: [
      { icon: '🧪', title: 'Software Testing & QA' },
      { icon: '🔧', title: 'Maintenance & Support' },
    ],
  },
];

// Budget ranges in both currencies (same order, roughly $1 = ₹80). Visitors in India see rupees by default.
export const budgetsUSD = ['Under $200', '$200 – $500', '$500 – $1,000', '$1,000 – $5,000', '$5,000 – $15,000', '$15,000+', 'Not sure yet'];
export const budgetsINR = ['Under ₹20,000', '₹20,000 – ₹40,000', '₹40,000 – ₹80,000', '₹80,000 – ₹4 Lakh', '₹4 Lakh – ₹12 Lakh', '₹12 Lakh+', 'Not sure yet'];

// Best guess of the visitor's country from the browser's time zone / language (no tracking, no external service)
export const detectCurrency = () => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/^Asia\/(Kolkata|Calcutta)$/.test(tz) || /-IN\b/i.test(navigator.language || '')) return 'INR';
  } catch {
    /* fall through to dollars */
  }
  return 'USD';
};
export const timelines = ['As soon as possible', '1 – 3 months', '3 – 6 months', 'Just exploring'];
// WPArt Studio "Get a website like this" popup (components/WebsiteEnquiryModal.jsx)
export const siteTimelines = ['Within 2 weeks', '2 – 4 weeks', '1 – 2 months', '2 – 3 months', 'Flexible / just exploring'];
export const sitePages = ['1 – 5 pages', '6 – 10 pages', '11 – 20 pages', '20+ pages', 'Not sure yet'];
export const siteFeatures = [
  'Contact / enquiry form', 'Online booking / appointments', 'Photo gallery / portfolio', 'Blog / news',
  'Online payments / shop', 'Pricing / packages', 'Testimonials / reviews', 'Video', 'Multiple languages',
  'Google Maps / locations', 'SEO setup', 'Logo / branding',
];
export const contentOptions = [
  { value: 'I will provide all text and images', hint: 'You send everything ready to use' },
  { value: 'I have some content, need help with the rest', hint: 'We fill the gaps' },
  { value: 'Please write the text and source the images', hint: 'We create the content for you' },
  { value: 'Reuse content from my current website', hint: 'We move it over and refresh it' },
];
export const contentDelivery = ['Email', 'Google Drive / Dropbox link', 'WhatsApp', 'Discuss on a call'];
export const domainOptions = ['I have a domain and hosting', 'I have a domain only', 'I need both', 'Not sure'];
export const contactPrefs = ['Email', 'Phone call', 'WhatsApp'];

export const allServices =serviceCategories.flatMap((c) => c.services.map((s) => s.title));
