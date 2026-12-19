// Central SEO settings. Pure data, so both the React app and the build script (scripts/seo-build.mjs) use it.
// Keep titles under ~60 characters and descriptions under ~155 so Google doesn't cut them off.
export const SITE = {
  name: 'WPArt',
  url: 'https://wpart.co.in', // no trailing slash
  image: 'https://wpart.co.in/images/og-image.jpg', // 1200x630, used when sharing links
  locale: 'en_IN',
};

// Local SEO: WPArt is in Vashi, Navi Mumbai. Titles, headings and structured data name Navi Mumbai / Mumbai so the
// site can rank for searches like "website development company in Navi Mumbai", while still serving clients worldwide.
export const AREA_SERVED = [
  { '@type': 'City', name: 'Navi Mumbai' },
  { '@type': 'City', name: 'Mumbai' },
  { '@type': 'City', name: 'Thane' },
  { '@type': 'Country', name: 'India' },
  'Worldwide',
];

export const pageSeo = {
  '/': {
    title: 'Website & App Development Company in Navi Mumbai | WPArt',
    description:
      'WPArt is a website, app and custom software development company in Vashi, Navi Mumbai, serving Mumbai and clients worldwide. 550+ websites. Free quote.',
    priority: '1.0',
  },
  '/about': {
    title: 'About WPArt | Web & Software Company in Navi Mumbai',
    description:
      'Meet WPArt, a website and software development company in Vashi, Navi Mumbai, building websites, apps and business software for clients in 15+ countries.',
    priority: '0.8',
  },
  '/services': {
    title: 'Web & Software Development Services, Navi Mumbai | WPArt',
    description:
      'Website, web app, mobile app, e-commerce, ERP, CRM, API and UI/UX development, testing and support for businesses in Navi Mumbai, Mumbai and worldwide.',
    priority: '0.9',
  },
  '/projects': {
    title: 'Website Design Portfolio & Projects | WPArt, Navi Mumbai',
    description: 'Websites and software WPArt has designed and built for businesses in Navi Mumbai, Mumbai, across India and abroad. See the live client sites.',
    priority: '0.7',
  },
  '/studio': {
    title: 'Website Templates for $100 | WPArt Studio',
    description:
      'Website templates for $100: designs by WPArt for photographers, clinics, wellness and legal firms. Browse the live sites and pick yours.',
    priority: '0.9',
  },
  '/workpilot': {
    title: 'WorkPilot HR Software | Free for 5 Logins | WPArt',
    description:
      'WorkPilot is HR management software for attendance, leave, payroll and recruitment. Free for up to 5 email logins, then simple monthly plans.',
    priority: '0.8',
  },
  '/youtube': {
    title: 'YouTube Video Tutorials | WordPress, Shopify, Photoshop | WPArt',
    description:
      'Free video tutorials on WordPress, Advanced Custom Fields, Shopify, Photoshop to HTML and more from the WPArt YouTube channel.',
    priority: '0.6',
  },
  '/blog': {
    title: 'Latest News & Articles | WPArt',
    description: 'News, tips and articles on web development, WordPress, software and design from the WPArt team.',
    priority: '0.7',
  },
  '/contact': {
    title: 'Contact WPArt, Vashi, Navi Mumbai | Free Project Quote',
    description:
      'Visit us in Sector 30A, Vashi, Navi Mumbai, call 8097 370 227 or send an enquiry about your website, app or software project for a free quote.',
    priority: '0.8',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | WPArt',
    description: 'How WPArt collects and uses information on wpart.co.in, including enquiry forms, cookies and Google AdSense advertising.',
    priority: '0.3',
  },
  '/terms': {
    title: 'Terms of Use | WPArt',
    description: 'The terms that apply when you use the WPArt website at wpart.co.in.',
    priority: '0.3',
  },
};

// Business details used for structured data (JSON-LD). Keep in sync with the footer.
export const business = {
  name: 'WPArt',
  legalName: 'WPArt',
  url: 'https://wpart.co.in/',
  logo: 'https://wpart.co.in/images/logo.jpg',
  phone: '+91 8097 370 227',
  email: 'info@wpart.co.in',
  address: {
    streetAddress: 'B/6, Mangalmurti apartment chs. Service Road, Sector 30A, Vashi',
    addressLocality: 'Navi Mumbai',
    addressRegion: 'Maharashtra',
    postalCode: '400705',
    addressCountry: 'IN',
  },
  sameAs: ['https://www.youtube.com/@mulehemant', 'https://www.facebook.com/profile.php?id=61573690950868'],
};

export const orgJsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['Organization', 'ProfessionalService'],
      '@id': 'https://wpart.co.in/#organization',
      name: business.name,
      legalName: business.legalName,
      url: business.url,
      logo: business.logo,
      image: SITE.image,
      telephone: business.phone,
      email: business.email,
      description: pageSeo['/'].description,
      address: { '@type': 'PostalAddress', ...business.address },
      areaServed: AREA_SERVED,
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '10:00',
        closes: '19:00',
      },
      sameAs: business.sameAs,
    },
    {
      '@type': 'WebSite',
      '@id': 'https://wpart.co.in/#website',
      url: `${SITE.url}/`,
      name: SITE.name,
      publisher: { '@id': 'https://wpart.co.in/#organization' },
    },
  ],
});

export const canonical = (path) => (path === '/' || path === '' ? `${SITE.url}/` : `${SITE.url}${path}`);

export const breadcrumbJsonLd = (crumbs) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: canonical(path),
  })),
});

// /studio: the offer is one product ("any template for $100"), so it is marked up as a single Product with an
// Offer (Google only shows product prices for single-product pages, not for lists of products).
export const studioJsonLd = (sites, price) => [
  {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Ready-Made Business Website Template',
    description:
      'A complete business website based on one of WPArt\'s live designs for photographers, clinics, wellness and legal firms, built for your business.',
    image: sites.map((s) => `${SITE.url}${s.images[0].src}`),
    brand: { '@type': 'Brand', name: SITE.name },
    category: 'Website templates',
    url: canonical('/studio'),
    offers: {
      '@type': 'Offer',
      price: price.replace(/[^0-9.]/g, ''),
      priceCurrency: price.trim().startsWith('$') ? 'USD' : 'INR',
      availability: 'https://schema.org/InStock',
      url: canonical('/studio'),
      seller: { '@id': 'https://wpart.co.in/#organization' },
    },
  },
  breadcrumbJsonLd([['Home', '/'], ['WPArt Studio', '/studio']]),
];

// Service page titles name the location, e.g. "Website Development Company in Navi Mumbai | WPArt": the longest
// wording that fits in 60 characters. localName: a clearer name where "<title> Company" reads oddly.
const localName = { 'maintenance-support': 'Website Maintenance & Support', 'software-testing-qa': 'Software Testing & QA Services' };
export const serviceMeta = (s) => {
  const name = localName[s.slug];
  const options = [
    !name && `${s.title} Company in Navi Mumbai | WPArt`,
    `${name || s.title} in Navi Mumbai | WPArt`,
    `${s.title} Services | WPArt`,
  ].filter(Boolean);
  return {
    title: options.find((t) => t.length <= 60) || options[options.length - 1],
    description:
      `${s.title} in Navi Mumbai, Mumbai and worldwide. ${s.tagline} ${s.overview}`.replace(/\s+/g, ' ').slice(0, 155).replace(/\s\S*$/, '') + '…',
  };
};

export const serviceJsonLd = (s) => {
  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.title,
      serviceType: s.title,
      description: s.overview,
      url: canonical(`/services/${s.slug}`),
      provider: { '@id': 'https://wpart.co.in/#organization' },
      areaServed: AREA_SERVED,
    },
    breadcrumbJsonLd([['Home', '/'], ['Services', '/services'], [s.title, `/services/${s.slug}`]]),
  ];
  if (s.faqs?.length) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: s.faqs.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
  }
  return graph;
};
