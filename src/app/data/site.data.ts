export interface NavItem {
  readonly label: string;
  readonly path: string;
}

export const SITE_BRAND = {
  wordmark: 'DRIFTRUN',
  tagline: 'Good shoes for loose plans.',
  heroMetaLeft: 'EDITION 01 / LIMITED RUN',
  heroMetaRight: 'DESIGNED IN PORTLAND — SHIPPED ALL INDIA',
  copyright: '© 2026 DRIFTRUN STUDIO',
  marqueeSegment: 'GOOD SHOES. LOOSE PLANS. — UP TO 50% OFF ON ORDERS ABOVE ₹2,500 (CODE: DRIFT50) — FREE ALL-INDIA EXPRESS DELIVERY — ',
  footerDisclaimer: '© 2026 DRIFTRUN STUDIO. Prototype storefront.',
} as const;

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { label: 'The drop', path: '/drop' },
  { label: 'Shoe preview', path: '/preview' },
];

export const FULL_MENU_ITEMS: readonly NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'The drop', path: '/drop' },
  { label: 'Shoe preview', path: '/preview' },
  { label: 'Offcut 01', path: '/product/offcut-01' },
  { label: 'About', path: '/about' },
  { label: 'FAQ & Delivery', path: '/faq' },
  { label: 'Contact', path: '/contact' },
  { label: 'Privacy', path: '/privacy' },
  { label: 'Terms', path: '/terms' },
];

export const FOOTER_LINKS: readonly NavItem[] = [
  { label: 'About', path: '/about' },
  { label: 'FAQ & Delivery', path: '/faq' },
  { label: 'Contact', path: '/contact' },
  { label: 'Privacy', path: '/privacy' },
  { label: 'Terms', path: '/terms' },
];
