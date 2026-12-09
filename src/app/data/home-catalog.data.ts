export interface HomeCatalogProduct {
  readonly number: string;
  readonly slug: string;
  readonly name: string;
  readonly price: number;
  readonly colorHex: string;
  readonly description: string;
  readonly imageUrl: string;
  readonly sideImageUrl: string;
}

const REGULAR_STYLE_PRICES: readonly number[] = [
  1799, 1899, 1699, 1799, 1699, 1699, 1599, 1999,
];

const REGULAR_STYLE_COLORS: readonly string[] = [
  '#A7AAA8',
  '#C7193D',
  '#178B62',
  '#CE3241',
  '#1C1B1A',
  '#567B4D',
  '#F4F4F1',
  '#D51E3A',
];

const REGULAR_STYLE_DESCRIPTIONS: readonly string[] = [
  'Neutral gray-and-white color blocking for an easy everyday rotation.',
  'A high-contrast red-and-black look with a bold running-shoe profile.',
  'Green accents bring a fresh color note to a clean white court-inspired shape.',
  'Red graphic overlays add contrast to a familiar low-top silhouette.',
  'Black and cream meet a gum-toned outsole for a retro-inspired look.',
  'Muted green panels give this classic striped profile an earthy feel.',
  'An all-white profile keeps the look minimal and versatile.',
  'Dark tones and red accents create a bold, modern runner silhouette.',
];

export const HOME_CATALOG: readonly HomeCatalogProduct[] = Array.from(
  { length: 8 },
  (_, index) => {
    const number = index + 1;
    const numberLabel = String(number).padStart(2, '0');
    const imageExtension = number === 3 ? 'avif' : 'webp';

    return {
      number: numberLabel,
      slug: `regular-style-${numberLabel}`,
      name: `DRIFTRUN Style ${numberLabel}`,
      price: REGULAR_STYLE_PRICES[index],
      colorHex: REGULAR_STYLE_COLORS[index],
      description: REGULAR_STYLE_DESCRIPTIONS[index],
      imageUrl: `/assets/shoes/${number}.${imageExtension}`,
      sideImageUrl: `/assets/shoes/${number}_side.webp`,
    };
  }
);
