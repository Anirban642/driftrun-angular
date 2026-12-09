import { Injectable, effect, signal } from '@angular/core';
import type { ShoeColorwayId } from '../../models/product.model';

export type WorkshopTintId = ShoeColorwayId;

export interface WorkshopTint {
  readonly id: WorkshopTintId;
  readonly name: string;
  readonly accentHex: string;
  readonly softHex: string;
}

const TINTS: Record<WorkshopTintId, WorkshopTint> = {
  tomato: {
    id: 'tomato',
    name: 'Tomato / Chalk',
    accentHex: '#D83922',
    softHex: '#F7DFDA',
  },
  cobalt: {
    id: 'cobalt',
    name: 'Cobalt / Putty',
    accentHex: '#1B50C2',
    softHex: '#DCE6FA',
  },
  moss: {
    id: 'moss',
    name: 'Moss / Bone',
    accentHex: '#546136',
    softHex: '#E5EAD9',
  },
};

@Injectable({ providedIn: 'root' })
export class ThemeTintService {
  readonly activeId = signal<WorkshopTintId>('tomato');
  readonly activeTint = signal<WorkshopTint>(TINTS.tomato);

  constructor() {
    effect(() => {
      const tint = this.activeTint();
      if (typeof document !== 'undefined') {
        const root = document.documentElement;
        root.style.setProperty('--workshop-accent', tint.accentHex);
        root.style.setProperty('--workshop-soft', tint.softHex);
      }
    });
  }

  setTint(id: WorkshopTintId): void {
    this.activeId.set(id);
    this.activeTint.set(TINTS[id]);
  }
}
