import { ShoeProduct } from '../models/product.model';

export const OFFCUT_01: ShoeProduct = {
  slug: 'offcut-01',
  code: 'DR-01',
  name: 'Offcut 01',
  edition: 'EDITION 01 / LIMITED RUN',
  tagline: 'Deadstock suede & open-cell mesh daily runner.',
  price: 1799,
  weightGrams: 310,
  dropMm: 8,
  stickerText: 'NEW BATCH',
  heroImageUrl: '/assets/shoes/preview-top.webp',
  sizes: [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13],
  colorways: [
    {
      id: 'tomato',
      name: 'Tomato / Chalk',
      tagline: 'Signal tomato suede mudguard over breathable chalk mesh.',
      bgHex: '#D83922',
      panelHex: '#D83922',
      upperHex: '#E43819',
      accentHex: '#F4EFE6',
      soleHex: '#E5DEC9',
      imageUrl: '/assets/shoes/offcut-01-tomato.webp',
      dropImageUrl: '/assets/shoes/drop-tomato.webp',
    },
    {
      id: 'cobalt',
      name: 'Cobalt / Putty',
      tagline: 'Deep cobalt suede overlays paired with warm putty mesh.',
      bgHex: '#1B50C2',
      panelHex: '#1B50C2',
      upperHex: '#1E40AF',
      accentHex: '#D8CFC0',
      soleHex: '#E5DEC9',
      imageUrl: '/assets/shoes/offcut-01-cobalt.webp',
      dropImageUrl: '/assets/shoes/drop-cobalt.webp',
    },
    {
      id: 'moss',
      name: 'Moss / Bone',
      tagline: 'Earthy olive moss suede over unbleached bone open-cell mesh.',
      bgHex: '#546136',
      panelHex: '#546136',
      upperHex: '#4A6337',
      accentHex: '#EFE9DD',
      soleHex: '#E5DEC9',
      imageUrl: '/assets/shoes/offcut-01-moss.webp',
      dropImageUrl: '/assets/shoes/drop-moss.webp',
    },
  ],
  specs: [
    {
      title: 'Upper & Materials',
      content:
        '1.8mm LWG-certified deadstock suede mudguard and heel counter paired with high-airflow open-cell cotton-poly mesh and flat waxed cotton laces.',
    },
    {
      title: 'Midsole & Cushioning',
      content:
        'Dual-density sculpted EVA foam midsole with an 8mm heel-to-toe drop (31mm heel / 23mm forefoot) tuned for all-day pavement comfort.',
    },
    {
      title: 'Outsole & Traction',
      content:
        'High-abrasion natural gum rubber waffle-rib tread with toe-bumper wrap for wet sidewalk grip.',
    },
    {
      title: 'Fit & Care',
      content:
        'True to US sneaker sizing with a generous forefoot box. Brush suede dry; spot-clean mesh with cold water.',
    },
  ],
  hotspots: [
    {
      id: 'toe-mudguard',
      label: '1.8mm Deadstock Suede',
      detail: 'Reinforced wrap-around toe mudguard and heel counter cut from surplus tannery suede.',
      xPercent: 74,
      yPercent: 56,
    },
    {
      id: 'open-mesh',
      label: 'Open-Cell Breathable Mesh',
      detail: 'High-airflow woven quarter panel keeps feet cool during humid city walks.',
      xPercent: 48,
      yPercent: 44,
    },
    {
      id: 'eva-midsole',
      label: 'Dual-Density EVA + Gum Tread',
      detail: '8mm drop sculpted foam cushioning over high-abrasion natural gum rubber.',
      xPercent: 36,
      yPercent: 72,
    },
  ],
};
