import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-shoe-artwork',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="artwork" [class.artwork--blend]="blendMultiply()">
      @if (imageUrl()) {
        <img
          [src]="imageUrl()"
          [alt]="alt()"
          class="artwork__img"
          loading="eager"
          decoding="async"
        />
      } @else {
        <div class="artwork__fallback" [style.background-color]="upperHex()"></div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .artwork {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border-radius: var(--radius-sm);
    }

    .artwork__img { transform: scale(1.14); object-position: 46% 48%;
      width: 100%;
      height: auto;
      object-fit: contain;
      user-select: none;
      -webkit-user-drag: none;
    }

    .artwork--blend .artwork__img { transform: scale(1.14); object-position: 46% 48%;
      mix-blend-mode: multiply;
    }

    .artwork__fallback {
      width: 100%;
      aspect-ratio: 4 / 3;
      border: 1px solid var(--color-ink);
    }
  `,
})
export class ShoeArtworkComponent {
  readonly imageUrl = input<string>('');
  readonly alt = input<string>('DRIFTRUN Offcut 01 sneaker');
  readonly upperHex = input<string>('#E43819');
  readonly accentHex = input<string>('#F4EFE6');
  readonly soleHex = input<string>('#E5DEC9');
  readonly blendMultiply = input<boolean>(false);
}
