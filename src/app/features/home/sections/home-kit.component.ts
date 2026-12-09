import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { MagnetDirective } from '../../../shared/directives/magnet.directive';
import { StampFeedbackDirective } from '../../../shared/directives/stamp-feedback.directive';

const ESSENTIALS = [
  {
    slug: 'ribbed-crew-socks',
    name: 'Heavy Rib Studio Socks (2-Pack)',
    price: 399,
    hex: '#EAE4D7',
    note: 'Unbleached combed cotton with cushioned heel.',
  },
  {
    slug: 'flat-chalk-laces',
    name: 'Spare Woven Laces — Chalk / Tomato',
    price: 249,
    hex: '#D83922',
    note: '120cm waxed cotton flat laces with dipped tips.',
  },
];

@Component({
  selector: 'app-home-kit',
  standalone: true,
  imports: [RouterLink, MagnetDirective, StampFeedbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="kit" aria-labelledby="kit-heading" data-reveal="mask-wipe">
      <div class="kit__head">
        <span class="kit__kicker display-type">COMPLETE THE KIT</span>
        <h2 id="kit-heading" class="kit__title display-type">STUDIO ESSENTIALS</h2>
      </div>

      <div class="kit__grid">
        @for (item of essentials; track item.slug) {
          <article class="kit-card" data-reveal-item>
            <div class="kit-card__swatch" [style.background-color]="item.hex"></div>
            <div class="kit-card__body">
              <h3 class="kit-card__name display-type">{{ item.name }}</h3>
              <p class="kit-card__note">{{ item.note }}</p>
            </div>
            <div class="kit-card__foot">
              <span class="kit-card__price display-type">₹{{ item.price }}</span>
              <button
                type="button"
                class="kit-card__btn display-type"
                appStampFeedback
                (click)="addEssential(item)"
              >
                + ADD TO BAG
              </button>
            </div>
          </article>
        }
      </div>

      <div class="drift-meter">
        <div class="drift-meter__top">
          <span class="display-type">DRIFT50 PROMO METER (50% OFF ≥ ₹2,500)</span>
          <strong class="display-type">
            @if (remaining() === 0) {
              UNLOCKED — USE CODE DRIFT50
            } @else {
              ₹{{ remaining().toLocaleString('en-IN') }} AWAY
            }
          </strong>
        </div>
        <div class="drift-meter__bar">
          <div class="drift-meter__fill" [style.width.%]="progress()"></div>
        </div>
      </div>
    </section>

    <section class="closing-cta" aria-labelledby="closing-heading" data-reveal="fade-up">
      <h2 id="closing-heading" class="closing-cta__title display-type">
        GOOD SHOES FOR LOOSE PLANS.
      </h2>
      <a routerLink="/product/offcut-01" class="closing-cta__btn display-type" appMagnet>
        CLAIM YOUR PAIR — ₹1,799
      </a>
    </section>
  `,
  styles: `
    .kit {
      padding: clamp(40px, 6vw, 80px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .kit__kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .kit__title {
      margin: 6px 0 0;
      font-size: clamp(28px, 4.5vw, 52px);
      line-height: 0.96;
    }

    .kit__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 16px;
    }

    .kit-card {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 18px;
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .kit-card__swatch {
      width: 42px;
      height: 42px;
      border-radius: var(--radius-sm);
      border: 1.5px solid var(--color-ink);
    }

    .kit-card__name {
      margin: 0 0 4px;
      font-size: 16px;
    }

    .kit-card__note {
      margin: 0;
      font-size: 13px;
    }

    .kit-card__foot {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .kit-card__btn {
      padding: 8px 14px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-ink);
      color: var(--color-cream);
      font-size: 11px;
      cursor: pointer;
    }

    .drift-meter {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 16px;
      background: var(--workshop-soft, #F7DFDA);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .drift-meter__top {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
    }

    .drift-meter__bar {
      height: 8px;
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      overflow: hidden;
    }

    .drift-meter__fill {
      height: 100%;
      background: var(--workshop-accent, var(--color-tomato));
      transition: width 280ms var(--ease-out-expo);
    }

    .closing-cta {
      padding: clamp(56px, 9vw, 120px) clamp(16px, 4vw, 64px);
      background: var(--color-ink);
      color: var(--color-cream);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }

    .closing-cta__title {
      margin: 0;
      font-size: clamp(36px, 7vw, 92px);
      line-height: 0.92;
      max-width: 14ch;
    }

    .closing-cta__btn {
      padding: 16px 28px;
      border: 1.5px solid var(--color-cream);
      border-radius: var(--radius-sm);
      background: var(--workshop-accent, var(--color-tomato));
      color: var(--color-cream);
      font-size: 13px;
      letter-spacing: 0.08em;
      text-decoration: none;
    }
  `,
})
export class HomeKitComponent {
  readonly essentials = ESSENTIALS;
  private readonly cart = inject(CartService);

  readonly remaining = computed(() => Math.max(0, 2500 - this.cart.subtotal()));
  readonly progress = computed(() => Math.min(100, (this.cart.subtotal() / 2500) * 100));

  addEssential(item: (typeof ESSENTIALS)[number]): void {
    this.cart.addItem({
      productSlug: item.slug,
      productName: item.name,
      colorwayName: 'One Size',
      colorwayHex: item.hex,
      size: 0,
      price: item.price,
      imageUrl: '',
    });
  }
}
