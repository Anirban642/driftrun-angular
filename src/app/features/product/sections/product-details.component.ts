import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OFFCUT_01 } from '../../../data/products.data';
import { ShoeAngleViewerComponent } from '../../../shared/components/shoe-angle-viewer/shoe-angle-viewer.component';
import { StitchLineComponent } from '../../../shared/components/stitch-line/stitch-line.component';

const CARE_CARDS = [
  { front: '01 · BRUSH DRY', back: 'Use a soft dry bristle brush to lift dust from canvas and suede.' },
  { front: '02 · SPOT CLEAN', back: 'Dab chalk foxing with mild soap and cold water. Never machine wash.' },
  { front: '03 · AIR DRY', back: 'Stuff with unbleached paper and dry away from direct sunlight.' },
];

const PRODUCT_FAQS = [
  { q: 'How does Offcut 01 fit?', a: 'True to US men’s sizing with a relaxed forefoot. Half-size up for wide feet.' },
  { q: 'What payment methods are supported?', a: 'UPI / QR, Credit & Debit Cards via Razorpay, plus Cash on Delivery.' },
  { q: 'Can I cancel my order?', a: 'Yes, self-service cancellation is available on /account before dispatch.' },
];

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [ShoeAngleViewerComponent, StitchLineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stitch-line />

    <section class="pdp-sec" aria-labelledby="rail-heading">
      <span class="pdp-kicker display-type">DETAIL RAIL</span>
      <h2 id="rail-heading" class="pdp-sec__title display-type">ALL THREE COLORWAYS</h2>
      <div class="detail-rail" data-cursor="DRAG">
        @for (cw of product.colorways; track cw.id) {
          <article class="rail-card" [style.background-color]="cw.bgHex">
            <span class="rail-card__label display-type">{{ cw.name }}</span>
            <app-shoe-angle-viewer
              [imageUrl]="cw.imageUrl"
              [angleImages]="cw.angleImages ?? []"
              [alt]="cw.name"
              [upperHex]="cw.upperHex"
              [accentHex]="cw.accentHex"
              [soleHex]="cw.soleHex"
            />
          </article>
        }
      </div>
    </section>

    <app-stitch-line />

    <!-- Care Instructions Flip Cards -->
    <section class="pdp-sec" aria-labelledby="care-heading">
      <span class="pdp-kicker display-type">WORKSHOP CARE</span>
      <h2 id="care-heading" class="pdp-sec__title display-type">TAP TO FLIP CARE CARDS</h2>
      <div class="care-grid">
        @for (card of careCards; track card.front; let i = $index) {
          <button
            type="button"
            class="care-card"
            [class.is-flipped]="flippedIndex() === i"
            (click)="toggleFlip(i)"
          >
            @if (flippedIndex() === i) {
              <span class="care-card__back">{{ card.back }}</span>
            } @else {
              <span class="care-card__front display-type">{{ card.front }}</span>
            }
          </button>
        }
      </div>
    </section>

    <app-stitch-line />

    <!-- Product FAQ -->
    <section class="pdp-sec" aria-labelledby="pdp-faq-heading">
      <span class="pdp-kicker display-type">QUICK ANSWERS</span>
      <h2 id="pdp-faq-heading" class="pdp-sec__title display-type">PRODUCT FAQ</h2>
      <div class="faq-list">
        @for (item of faqs; track item.q; let i = $index) {
          <div class="faq-item">
            <button
              type="button"
              class="faq-item__q display-type"
              [attr.aria-expanded]="openFaqIndex() === i"
              (click)="toggleFaq(i)"
            >
              {{ item.q }}
            </button>
            @if (openFaqIndex() === i) {
              <p class="faq-item__a" animate.enter="accordion-enter" animate.leave="accordion-leave">
                {{ item.a }}
              </p>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .pdp-sec {
      padding: clamp(32px, 5vw, 64px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
    }

    .pdp-kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .pdp-sec__title {
      margin: 6px 0 20px;
      font-size: clamp(24px, 4vw, 42px);
    }

    .detail-rail {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(260px, 340px);
      gap: 16px;
      overflow-x: auto;
      padding-bottom: 8px;
    }

    .rail-card {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .rail-card__label {
      font-size: 13px;
    }

    .care-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
    }

    .care-card {
      min-height: 140px;
      padding: 20px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      color: var(--color-ink);
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 200ms ease, color 200ms ease;
    }

    .care-card.is-flipped {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .care-card__front {
      font-size: 16px;
    }

    .care-card__back {
      font-size: 13px;
      line-height: 1.5;
    }

    .faq-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 720px;
    }

    .faq-item {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 14px 16px;
      background: var(--color-cream);
    }

    .faq-item__q {
      display: block;
      width: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      font-size: 14px;
      text-align: left;
      cursor: pointer;
    }

    .accordion-enter {
      animation: accordionIn 220ms var(--ease-out-expo) both;
    }

    .accordion-leave {
      animation: accordionOut 140ms ease-in both;
    }

    @keyframes accordionIn {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes accordionOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(-3px); }
    }

    .faq-item__a {
      margin: 10px 0 0;
      font-size: 13px;
      line-height: 1.5;
    }
  `,
})
export class ProductDetailsComponent {
  readonly product = OFFCUT_01;
  readonly careCards = CARE_CARDS;
  readonly faqs = PRODUCT_FAQS;
  readonly flippedIndex = signal<number | null>(null);
  readonly openFaqIndex = signal<number | null>(null);

  toggleFlip(idx: number): void {
    this.flippedIndex.set(this.flippedIndex() === idx ? null : idx);
  }

  toggleFaq(idx: number): void {
    this.openFaqIndex.set(this.openFaqIndex() === idx ? null : idx);
  }
}
