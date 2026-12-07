import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { OFFCUT_01 } from '../../data/products.data';
import { ShoeColorway } from '../../models/product.model';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-drop',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="drop-page">
      <!-- 220vh Pinned Color-Shifting Runway Stage -->
      <section
        #runwayRef
        class="runway"
        [style.background-color]="activeColorway().bgHex"
        aria-label="Edition 01 interactive colorway showcase"
      >
        <div class="runway__sticky">
          <div class="runway__top">
            <span class="runway__code">
              {{ product.code }} / {{ product.edition }} — THREE COLORWAYS
            </span>
            <span class="runway__hint">SCROLL OR PICK A COLORWAY</span>
          </div>

          <div class="runway__grid">
            <div class="runway__copy">
              <span class="runway__index">0{{ activeIndex() + 1 }} / 0{{ product.colorways.length }}</span>
              <h1 class="runway__title">THE<br />DROP.</h1>
              <p class="runway__name">{{ product.name }} — {{ activeColorway().name }}</p>
              <p class="runway__tagline">{{ activeColorway().tagline }}</p>

              <div class="runway__swatches" role="tablist" aria-label="Colorway selector">
                @for (cw of product.colorways; track cw.id; let i = $index) {
                  <button
                    type="button"
                    role="tab"
                    class="swatch"
                    [class.swatch--active]="activeIndex() === i"
                    [attr.aria-selected]="activeIndex() === i"
                    (click)="selectColorway(i)"
                  >
                    <span class="swatch__dot" [style.background-color]="cw.upperHex"></span>
                    <span>{{ cw.name }}</span>
                  </button>
                }
              </div>

              <div class="runway__actions">
                <a
                  [routerLink]="['/product', product.slug]"
                  [queryParams]="{ color: activeColorway().id }"
                  class="btn btn--ink"
                >
                  Inspect &amp; Size — ₹{{ product.price.toLocaleString("en-IN") }}
                </a>
                <button type="button" class="btn btn--outline" (click)="quickAdd(activeColorway())">
                  Quick Add US 10
                </button>
              </div>
            </div>

            <div class="runway__stage">
              <div class="runway__badge">{{ product.stickerText }}</div>
              <div class="runway__viewport">
                @for (cw of product.colorways; track cw.id; let i = $index) {
                  <img
                    [src]="cw.imageUrl"
                    [alt]="product.name + ' in ' + cw.name"
                    class="runway__shoe"
                    [class.runway__shoe--active]="activeIndex() === i"
                    [style.transform]="getShoeTransform(cw.id)"
                  />
                }
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- All 3 Colorways Editorial Lineup -->
      <section class="lineup" aria-label="All Edition 01 colorways">
        <div class="lineup__header">
          <div>
            <span class="eyebrow">EDITION 01 LINEUP</span>
            <h2 class="lineup__title">Three deadstock runs.</h2>
          </div>
          <p class="lineup__sub">
            Cut from surplus tannery suede lots. Once a batch sells through, the exact shade is retired.
          </p>
        </div>

        <div class="lineup__grid">
          @for (cw of product.colorways; track cw.id) {
            <article class="card">
              <a
                [routerLink]="['/product', product.slug]"
                [queryParams]="{ color: cw.id }"
                class="card__media"
                [style.background-color]="cw.bgHex"
              >
                <img
                  [src]="cw.imageUrl"
                  [alt]="product.name + ' in ' + cw.name"
                  class="card__img"
                  [class.card__img--tomato]="cw.id === 'tomato'"
                  [class.card__img--moss]="cw.id === 'moss'"
                />
                <span class="card__pill">LIMITED RUN</span>
              </a>

              <div class="card__body">
                <div class="card__meta">
                  <h3 class="card__name">{{ product.name }} — {{ cw.name }}</h3>
                  <span class="card__price">₹{{ product.price.toLocaleString("en-IN") }}</span>
                </div>
                <p class="card__desc">{{ cw.tagline }}</p>
                <div class="card__footer">
                  <a
                    [routerLink]="['/product', product.slug]"
                    [queryParams]="{ color: cw.id }"
                    class="card__link"
                  >
                    Select Size →
                  </a>
                  <button type="button" class="card__quick" (click)="quickAdd(cw)">
                    + Bag (US 10)
                  </button>
                </div>
              </div>
            </article>
          }
        </div>
      </section>
    </div>
  `,
  styles: `
    .drop-page {
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .runway {
      position: relative;
      height: 220vh;
      transition: background-color 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .runway__sticky {
      position: sticky;
      top: var(--nav-height);
      height: calc(100vh - var(--nav-height));
      padding: var(--space-4) var(--gutter-desktop) var(--space-5);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }

    .runway__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: var(--font-display);
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #F6F2EA;
      opacity: 0.92;
    }

    .runway__grid {
      display: grid;
      grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.15fr);
      align-items: center;
      gap: var(--space-6);
      flex: 1;
    }

    .runway__index {
      display: inline-block;
      font-family: var(--font-display);
      font-size: 0.85rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #F6F2EA;
      margin-bottom: var(--space-2);
    }

    .runway__title {
      font-family: var(--font-display);
      font-size: clamp(3.6rem, 7.2vw, 6.8rem);
      font-weight: 900;
      line-height: 0.9;
      letter-spacing: -0.04em;
      color: #F6F2EA;
      margin: 0 0 var(--space-3);
    }

    .runway__name {
      font-family: var(--font-display);
      font-size: 1.15rem;
      font-weight: 800;
      color: #F6F2EA;
      margin: 0 0 6px;
    }

    .runway__tagline {
      font-size: 0.98rem;
      line-height: 1.55;
      color: rgba(246, 242, 234, 0.92);
      max-width: 40ch;
      margin: 0 0 var(--space-4);
    }

    .runway__swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: var(--space-4);
    }

    .swatch {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      background: rgba(246, 242, 234, 0.14);
      color: #F6F2EA;
      border: 1.5px solid rgba(246, 242, 234, 0.55);
      border-radius: var(--radius-sm);
      font-family: var(--font-display);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      cursor: pointer;
      transition: all 180ms ease;
    }

    .swatch--active {
      background: var(--color-ink);
      color: var(--color-cream);
      border-color: var(--color-ink);
    }

    .swatch__dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 1px solid #F6F2EA;
    }

    .runway__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 13px 22px;
      border-radius: var(--radius-sm);
      font-family: var(--font-display);
      font-size: 0.82rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
      transition: transform 160ms ease, background-color 160ms ease;
    }

    .btn--ink {
      background: var(--color-ink);
      color: var(--color-cream);
      border: 1.5px solid var(--color-ink);
    }

    .btn--outline {
      background: transparent;
      color: #F6F2EA;
      border: 1.5px solid #F6F2EA;
    }

    .btn:hover {
      transform: translateY(-2px);
    }

    .runway__stage {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .runway__viewport {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      -webkit-mask-image: radial-gradient(ellipse 86% 82% at 48% 48%, #000 74%, transparent 100%);
      mask-image: radial-gradient(ellipse 86% 82% at 48% 48%, #000 74%, transparent 100%);
    }

    .runway__badge {
      position: absolute;
      top: 6%;
      right: 6%;
      z-index: 3;
      padding: 6px 12px;
      background: var(--color-sky);
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
      font-family: var(--font-display);
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      transform: rotate(5deg);
    }

    .runway__shoe {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 46% 48%;
      opacity: 0;
      pointer-events: none;
      transition: opacity 380ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 220ms ease-out;
      user-select: none;
      -webkit-user-drag: none;
    }

    .runway__shoe--active {
      opacity: 1;
      z-index: 2;
    }

    /* Editorial 3-Card Lineup */
    .lineup {
      padding: var(--space-8) var(--gutter-desktop);
      border-top: 1px solid var(--color-ink);
    }

    .lineup__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: var(--space-4);
      margin-bottom: var(--space-6);
    }

    .eyebrow {
      display: block;
      font-family: var(--font-display);
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--color-tomato-deep);
      margin-bottom: 8px;
    }

    .lineup__title {
      font-family: var(--font-display);
      font-size: clamp(2rem, 4vw, 3.2rem);
      font-weight: 900;
      letter-spacing: -0.03em;
      margin: 0;
    }

    .lineup__sub {
      max-width: 38ch;
      font-size: 0.96rem;
      line-height: 1.55;
      color: var(--color-ink-muted);
      margin: 0;
    }

    .lineup__grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-4);
    }

    .card {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      overflow: hidden;
      background: #FAF6EE;
      display: flex;
      flex-direction: column;
    }

    .card__media {
      position: relative;
      display: block;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      border-bottom: 1.5px solid var(--color-ink);
    }

    .card__img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 46% 48%;
      transform: scale(1.15);
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .card__img--tomato {
      transform: scale(1.19) translateY(-6px) rotate(-6.5deg);
    }

    .card__img--moss {
      transform: scale(1.16) translateY(-18px) rotate(-1.5deg);
    }

    .card:hover .card__img {
      transform: scale(1.19) rotate(-2deg);
    }

    .card:hover .card__img--tomato {
      transform: scale(1.23) translateY(-6px) rotate(-8.5deg);
    }

    .card:hover .card__img--moss {
      transform: scale(1.2) translateY(-18px) rotate(-3.5deg);
    }

    .card__pill {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 2;
      padding: 4px 10px;
      background: var(--color-cream);
      color: var(--color-ink);
      border: 1px solid var(--color-ink);
      font-family: var(--font-display);
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.07em;
    }

    .card__body {
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .card__meta {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 8px;
    }

    .card__name {
      font-family: var(--font-display);
      font-size: 1.05rem;
      font-weight: 800;
      margin: 0;
    }

    .card__price {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 1rem;
    }

    .card__desc {
      font-size: 0.9rem;
      line-height: 1.5;
      color: var(--color-ink-muted);
      margin: 0 0 var(--space-4);
      flex: 1;
    }

    .card__footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      border-top: 1px solid rgba(28, 27, 26, 0.16);
    }

    .card__link {
      font-family: var(--font-display);
      font-size: 0.8rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--color-ink);
      text-decoration: none;
    }

    .card__quick {
      background: var(--color-ink);
      color: var(--color-cream);
      border: none;
      border-radius: var(--radius-sm);
      padding: 8px 12px;
      font-family: var(--font-display);
      font-size: 0.74rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      cursor: pointer;
    }

    @media (max-width: 960px) {
      .runway {
        height: auto;
      }

      .runway__sticky {
        position: static;
        height: auto;
        padding: var(--space-5) var(--gutter-mobile);
      }

      .runway__grid {
        grid-template-columns: 1fr;
      }

      .lineup {
        padding: var(--space-6) var(--gutter-mobile);
      }

      .lineup__header {
        flex-direction: column;
        align-items: flex-start;
      }

      .lineup__grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class DropComponent implements OnInit {
  private readonly cart = inject(CartService);

  @ViewChild('runwayRef') private runwayRef?: ElementRef<HTMLElement>;

  readonly product = OFFCUT_01;
  readonly activeIndex = signal(0);
  readonly scrollTilt = signal(0);

  readonly activeColorway = computed(
    () => this.product.colorways[this.activeIndex()] ?? this.product.colorways[0]
  );

  ngOnInit(): void {
    this.onScroll();
  }

  getShoeTransform(colorwayId: string): string {
    const floatY = Math.sin(this.scrollTilt() * 0.12) * 8;
    const baseScale = colorwayId === 'tomato' ? 1.2 : 1.16;
    const baseY = colorwayId === 'moss' ? -38 : colorwayId === 'tomato' ? -10 : 0;
    const baseTilt = colorwayId === 'tomato' ? -6.5 : colorwayId === 'moss' ? -2 : 0;
    return `scale(${baseScale}) translateY(${floatY + baseY}px) rotate(${this.scrollTilt() + baseTilt}deg)`;
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const el = this.runwayRef?.nativeElement;
    if (!el || window.innerWidth <= 960) return;

    const rect = el.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) return;

    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    const idx = Math.min(
      this.product.colorways.length - 1,
      Math.floor(progress * this.product.colorways.length)
    );
    this.activeIndex.set(idx);
    this.scrollTilt.set((progress - 0.5) * -6);
  }

  selectColorway(index: number): void {
    this.activeIndex.set(index);
  }

  quickAdd(cw: ShoeColorway): void {
    this.cart.addItem({
      productSlug: this.product.slug,
      productName: this.product.name,
      colorwayName: cw.name,
      colorwayHex: cw.upperHex,
      size: 10,
      price: this.product.price,
      imageUrl: cw.imageUrl,
    });
    this.cart.openDrawer();
  }
}
