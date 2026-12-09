import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOME_CATALOG } from '../../../data/home-catalog.data';

@Component({
  selector: 'app-home-catalog',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="shoes" class="catalog" aria-labelledby="catalog-title">
      <header class="catalog__header">
        <p class="catalog__kicker display-type">DRIFTRUN · EVERYDAY SNEAKERS</p>
        <h2 id="catalog-title" class="catalog__title display-type">FIND YOUR PAIR.</h2>
        <p class="catalog__note">Eight styles. Made for wherever the day goes.</p>
      </header>

      <div class="catalog__grid">
        @for (product of products; track product.number) {
          <a
            [routerLink]="['/product/regular', product.slug]"
            class="product-card"
            [attr.aria-label]="'DRIFTRUN style ' + product.number + ', focus or swipe to view the side angle'"
            [class.is-side-active]="activeSide() === product.number"
            (pointerdown)="onPointerDown($event)"
            (pointerup)="onPointerUp($event, product.number)"
            (pointercancel)="onPointerCancel($event)"
            (click)="onCardClick($event)"
          >
            <div class="product-card__image">
              <img
                class="product-card__angle product-card__angle--main"
                [src]="product.imageUrl"
                [alt]="'DRIFTRUN style ' + product.number + ' sneaker'"
                loading="lazy"
                decoding="async"
              />
              <img
                class="product-card__angle product-card__angle--side"
                [src]="product.sideImageUrl"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />
              <span class="product-card__view display-type">SIDE VIEW</span>
              <span class="product-card__indicators" aria-hidden="true">
                <span class="product-card__dot product-card__dot--main"></span>
                <span class="product-card__dot product-card__dot--side"></span>
              </span>
            </div>
            <div class="product-card__meta">
              <span class="product-card__number display-type">DRIFTRUN / {{ product.number }}</span>
              <span class="product-card__title display-type">
                STYLE {{ product.number }} · ₹{{ product.price.toLocaleString('en-IN') }}
              </span>
            </div>
          </a>
        }
      </div>
    </section>
  `,
  styles: `
    .catalog {
      padding: clamp(44px, 7vw, 96px) clamp(16px, 5vw, 72px);
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .catalog__header {
      max-width: 1560px;
      margin: 0 auto clamp(28px, 4vw, 48px);
    }

    .catalog__kicker {
      margin: 0 0 10px;
      color: var(--color-tomato);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.14em;
    }

    .catalog__title {
      margin: 0;
      font-size: clamp(34px, 6vw, 76px);
      letter-spacing: -0.055em;
      line-height: 0.95;
    }

    .catalog__note {
      margin: 12px 0 0;
      color: #555955;
      font-size: 14px;
    }

    .catalog__grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      max-width: 1560px;
      margin: 0 auto;
    }

    .product-card {
      display: block;
      min-width: 0;
      background: #111312;
      color: #f4f3ef;
      touch-action: pan-y;
    }

    .product-card:focus-visible {
      outline-color: var(--color-ink);
    }

    .product-card__image {
      position: relative;
      overflow: hidden;
      aspect-ratio: 0.9;
      background: #f7f7f5;
      transition: box-shadow 320ms ease;
    }

    .product-card__angle {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity 320ms ease, transform 500ms var(--ease-out-expo);
    }

    .product-card__angle--main {
      opacity: 1;
    }

    .product-card__angle--side {
      opacity: 0;
    }

    .product-card__view {
      position: absolute;
      right: 10px;
      bottom: 10px;
      padding: 7px 9px;
      background: rgba(17, 19, 18, 0.86);
      color: #f4f3ef;
      font-size: 9px;
      letter-spacing: 0.08em;
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 240ms ease, transform 240ms ease;
    }

    .product-card__indicators {
      position: absolute;
      left: 10px;
      bottom: 14px;
      display: flex;
      gap: 5px;
      pointer-events: none;
    }

    .product-card__dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #1c1b1a;
      opacity: 0.3;
      transition: opacity 180ms ease, transform 180ms ease;
    }

    .product-card__dot--main {
      opacity: 1;
    }

    .product-card:hover .product-card__angle--main,
    .product-card:focus-within .product-card__angle--main,
    .product-card.is-side-active .product-card__angle--main {
      opacity: 0;
    }

    .product-card:hover .product-card__angle--side,
    .product-card:focus-within .product-card__angle--side,
    .product-card.is-side-active .product-card__angle--side {
      opacity: 1;
    }

    .product-card:hover .product-card__angle,
    .product-card:focus-within .product-card__angle,
    .product-card.is-side-active .product-card__angle {
      transform: scale(1.035);
    }

    .product-card:hover .product-card__view,
    .product-card:focus-within .product-card__view,
    .product-card.is-side-active .product-card__view {
      opacity: 1;
      transform: translateY(0);
    }

    .product-card:hover .product-card__image,
    .product-card:focus-within .product-card__image,
    .product-card.is-side-active .product-card__image {
      box-shadow: 0 16px 38px rgba(0, 0, 0, 0.24);
    }

    .product-card:hover .product-card__dot--main,
    .product-card:focus-within .product-card__dot--main,
    .product-card.is-side-active .product-card__dot--main {
      opacity: 0.3;
    }

    .product-card:hover .product-card__dot--side,
    .product-card:focus-within .product-card__dot--side,
    .product-card.is-side-active .product-card__dot--side {
      opacity: 1;
      transform: scale(1.25);
    }

    .product-card__meta {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      padding: 12px;
      background: #111312;
      color: #f4f3ef;
    }

    .product-card__number {
      color: #b7bab6;
      font-size: 11px;
      letter-spacing: 0.08em;
    }

    .product-card__title {
      color: #f4f3ef;
      font-size: 12px;
      letter-spacing: 0.04em;
    }

    @media (min-width: 700px) {
      .catalog__grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 18px;
      }

      .product-card__image {
        aspect-ratio: 0.88;
      }
    }

    @media (min-width: 1100px) {
      .catalog__grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 22px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .product-card__angle,
      .product-card__view,
      .product-card__image,
      .product-card__dot {
        transition: none;
      }
    }
  `,
})
export class HomeCatalogComponent {
  readonly products = HOME_CATALOG;
  readonly activeSide = signal<string | null>(null);

  private readonly touchStarts = new Map<number, { x: number; y: number }>();
  private blockTapUntil = 0;

  onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'touch') return;
    this.touchStarts.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  onPointerUp(event: PointerEvent, number: string): void {
    const start = this.touchStarts.get(event.pointerId);
    this.touchStarts.delete(event.pointerId);
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 36 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    this.blockTapUntil = Date.now() + 500;
    this.activeSide.update((active) =>
      active === number ? null : number
    );
  }

  onCardClick(event: MouseEvent): void {
    if (event.detail > 0 && Date.now() < this.blockTapUntil) {
      event.preventDefault();
      this.blockTapUntil = 0;
    }
  }

  onPointerCancel(event: PointerEvent): void {
    this.touchStarts.delete(event.pointerId);
  }
}
