export type ShoeColorwayId = 'tomato' | 'cobalt' | 'moss';

export interface ShoeColorway {
  readonly id: ShoeColorwayId;
  readonly name: string;
  readonly tagline: string;
  readonly bgHex: string;
  readonly panelHex: string;
  readonly upperHex: string;
  readonly accentHex: string;
  readonly soleHex: string;
  readonly imageUrl: string;
  readonly dropImageUrl: string;
  readonly angleImages?: readonly string[];
}

export interface ShoeSpec {
  readonly title: string;
  readonly content: string;
}

export interface ShoeHotspot {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly xPercent: number;
  readonly yPercent: number;
}

export interface ShoeProduct {
  readonly slug: string;
  readonly code: string;
  readonly name: string;
  readonly edition: string;
  readonly tagline: string;
  readonly price: number;
  readonly weightGrams: number;
  readonly dropMm: number;
  readonly stickerText: string;
  readonly heroImageUrl: string;
  readonly sizes: readonly number[];
  readonly colorways: readonly ShoeColorway[];
  readonly specs: readonly ShoeSpec[];
  readonly hotspots: readonly ShoeHotspot[];
}
