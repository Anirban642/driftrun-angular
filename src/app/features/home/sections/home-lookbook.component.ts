import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { MotionService } from '../../../core/services/motion.service';
import { HOME_CATALOG } from '../../../data/home-catalog.data';

@Component({
  selector: 'app-home-lookbook',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="lookbook" aria-labelledby="lookbook-title">
      <header class="lookbook__header">
        <div>
          <p class="lookbook__kicker display-type">THE DRIFTRUN ROTATION</p>
          <h2 id="lookbook-title" class="lookbook__title display-type">ONE ROTATION. EIGHT STYLES.</h2>
        </div>
        <div class="lookbook__controls" aria-label="Carousel controls">
          <button type="button" aria-label="Previous style" (click)="scroll(-1)">←</button>
          <button type="button" aria-label="Next style" (click)="scroll(1)">→</button>
        </div>
      </header>

      <div
        #track
        class="lookbook__track"
        role="region"
        aria-label="Style spotlight carousel"
        tabindex="0"
      >
        @for (product of products; track product.number) {
          <article class="lookbook-card">
            <div class="lookbook-card__media">
              <img
                [src]="product.imageUrl"
                [alt]="'DRIFTRUN style ' + product.number"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div class="lookbook-card__copy">
              <span class="lookbook-card__number display-type">STYLE {{ product.number }} / 08</span>
              <h3 class="lookbook-card__title display-type">{{ copyByStyle[product.number].title }}</h3>
              <p>{{ copyByStyle[product.number].description }}</p>
              <a class="lookbook-card__link display-type" href="#shoes">
                {{ copyByStyle[product.number].linkText }}
              </a>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: `
    .lookbook {
      padding: clamp(44px, 7vw, 88px) clamp(16px, 5vw, 72px);
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .lookbook__header {
      max-width: 1560px;
      margin: 0 auto 28px;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 20px;
    }

    .lookbook__kicker {
      margin: 0 0 10px;
      color: var(--color-ink-muted);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.14em;
    }

    .lookbook__title {
      margin: 0;
      font-size: clamp(28px, 5vw, 58px);
      letter-spacing: -0.05em;
      line-height: 0.98;
    }

    .lookbook__controls {
      display: flex;
      flex: 0 0 auto;
      gap: 8px;
    }

    .lookbook__controls button {
      width: 44px;
      height: 44px;
      border: 1px solid var(--color-ink);
      border-radius: 50%;
      color: var(--color-ink);
      font-size: 21px;
      line-height: 1;
      transition: color 180ms ease, background 180ms ease;
    }

    .lookbook__controls button:hover {
      color: var(--color-cream);
      background: var(--color-ink);
    }

    .lookbook__track {
      display: flex;
      gap: 18px;
      max-width: 1560px;
      margin: 0 auto;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scroll-snap-type: x mandatory;
      scroll-padding-inline: 1px;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }

    .lookbook__track::-webkit-scrollbar {
      display: none;
    }

    .lookbook-card {
      display: grid;
      flex: 0 0 min(80vw, 1100px);
      grid-template-columns: 1fr 1fr;
      min-height: 520px;
      overflow: hidden;
      background: #111312;
      border: 1px solid #111312;
      scroll-snap-align: start;
    }

    .lookbook-card__media {
      position: relative;
      display: grid;
      min-width: 0;
      min-height: 0;
      place-items: center;
      overflow: hidden;
      background: #fff;
    }

    .lookbook-card__media img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      transition: transform 500ms var(--ease-out-expo);
    }

    .lookbook-card:hover .lookbook-card__media img {
      transform: scale(1.035);
    }

    .lookbook-card__copy {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      padding: clamp(24px, 5vw, 72px);
      color: #f4f3ef;
      background: #111312;
    }

    .lookbook-card__number {
      color: #b7bab6;
      font-size: 11px;
      letter-spacing: 0.12em;
    }

    .lookbook-card__title {
      margin: 18px 0;
      font-size: clamp(34px, 5vw, 68px);
      letter-spacing: -0.06em;
      line-height: 0.9;
    }

    .lookbook-card__copy p {
      max-width: 34ch;
      margin: 0;
      color: #d3d4d0;
      font-size: 15px;
      line-height: 1.5;
    }

    .lookbook-card__link {
      display: inline-flex;
      margin-top: 30px;
      padding: 12px 15px;
      border: 1px solid #f4f3ef;
      color: #f4f3ef;
      font-size: 11px;
      letter-spacing: 0.06em;
      transition: color 180ms ease, background 180ms ease;
    }

    .lookbook-card__link:hover {
      color: #111312;
      background: #f4f3ef;
    }

    @media (max-width: 699px) {
      .lookbook__header {
        align-items: flex-end;
        gap: 12px;
      }

      .lookbook__controls {
        gap: 5px;
      }

      .lookbook__controls button {
        width: 36px;
        height: 36px;
      }

      .lookbook__track {
        gap: 12px;
      }

      .lookbook-card {
        flex-basis: 86vw;
        grid-template-columns: 1fr;
        grid-template-rows: auto 1fr;
        min-height: 0;
      }

      .lookbook-card__media {
        aspect-ratio: 1.25;
      }

      .lookbook-card__copy {
        padding: 22px;
      }

      .lookbook-card__title {
        margin: 12px 0;
      }

      .lookbook-card__link {
        margin-top: 20px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .lookbook__controls button,
      .lookbook-card__media img,
      .lookbook-card__link {
        transition: none;
      }
    }
  `,
})
export class HomeLookbookComponent {
  readonly products = HOME_CATALOG;
  readonly copyByStyle: Readonly<Record<string, { title: string; description: string; linkText: string }>> = {
    '01': {
      title: 'CLEAN LINES. OPEN DAYS.',
      description: 'A clean neutral look that slips easily into the everyday rotation.',
      linkText: 'SEE STYLE 01 →',
    },
    '02': {
      title: 'TURN UP THE COLOR.',
      description: 'A bright red look for days when your pair should stand out.',
      linkText: 'SEE STYLE 02 →',
    },
    '03': {
      title: 'COURT-INSPIRED CLASSIC.',
      description: 'Green stripes bring a familiar sport-inspired feel to this white profile.',
      linkText: 'SEE STYLE 03 →',
    },
    '04': {
      title: 'MAKE A BOLDER MOVE.',
      description: 'Graphic red-and-black contrast makes this style hard to miss.',
      linkText: 'SEE STYLE 04 →',
    },
    '05': {
      title: 'RETRO, WITH A TWIST.',
      description: 'Black, cream, and gum-toned details give this look a throwback mood.',
      linkText: 'SEE STYLE 05 →',
    },
    '06': {
      title: 'GREEN ON THE GO.',
      description: 'A muted green upper brings an earthy note to the lineup.',
      linkText: 'SEE STYLE 06 →',
    },
    '07': {
      title: 'A CLEAN SLATE.',
      description: 'An all-white profile keeps the look minimal and bright.',
      linkText: 'SEE STYLE 07 →',
    },
    '08': {
      title: 'DARK TONES. BIG ENERGY.',
      description: 'Black and red make a high-contrast finish for the rotation.',
      linkText: 'SEE STYLE 08 →',
    },
  };

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  private readonly motion = inject(MotionService);

  scroll(direction: -1 | 1): void {
    const track = this.track()?.nativeElement;
    if (!track) return;

    track.scrollBy({
      left: direction * track.clientWidth * 0.88,
      behavior: this.motion.motionEnabled() ? 'smooth' : 'auto',
    });
  }
}
