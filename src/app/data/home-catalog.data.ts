export interface HomeCatalogProduct {
  readonly number: string;
  readonly imageUrl: string;
  readonly sideImageUrl: string;
}

export const HOME_CATALOG: readonly HomeCatalogProduct[] = Array.from(
  { length: 8 },
  (_, index) => {
    const number = index + 1;
    const imageExtension = number === 3 ? 'avif' : 'webp';

    return {
      number: String(number).padStart(2, '0'),
      imageUrl: `/assets/shoes/${number}.${imageExtension}`,
      sideImageUrl: `/assets/shoes/${number}_side.webp`,
    };
  }
);
