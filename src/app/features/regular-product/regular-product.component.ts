import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CartService } from '../../core/services/cart.service';
import { HOME_CATALOG, HomeCatalogProduct } from '../../data/home-catalog.data';

interface InventoryColorway {
  readonly name: string;
  readonly stockBySize?: Readonly<Record<string, number>>;
}

interface InventoryProduct {
  readonly inventoryMode?: 'DEMO' | 'LIVE';
  readonly colorways?: readonly InventoryColorway[];
}

const US_SIZES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13];
const DEMO_STOCK_PER_SIZE = 6;

@Component({
  selector: 'app-regular-product',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (product(); as item) {
      <main class="regular-pdp">
        <nav class="regular-pdp__breadcrumb" aria-label="Breadcrumb">
          <a routerLink="/">HOME</a>
          <span aria-hidden="true">/</span>
          <a routerLink="/" fragment="shoes">EVERYDAY ROTATION</a>
          <span aria-hidden="true">/</span>
          <span>STYLE {{ item.number }}</span>
        </nav>

        <section class="regular-pdp__layout" aria-labelledby="regular-product-title">
          <div class="regular-pdp__gallery">
            <div class="regular-pdp__photo" [style.--shoe-accent]="item.colorHex">
              <span class="regular-pdp__gallery-label display-type">
                EVERYDAY ROTATION / {{ item.number }}
              </span>
              <img
                [src]="galleryImages()[activeImage()]"
                [alt]="item.name + (activeImage() === 0 ? ' main view' : ' side view')"
                fetchpriority="high"
                decoding="async"
              />
              <span class="regular-pdp__gallery-count display-type">
                0{{ activeImage() + 1 }} / 02
              </span>
            </div>

            <div class="regular-pdp__angles" role="group" aria-label="Product image angles">
              @for (image of galleryImages(); track image; let index = $index) {
                <button
                  type="button"
                  class="regular-pdp__angle"
                  [class.is-active]="activeImage() === index"
                  [attr.aria-label]="index === 0 ? 'Show front angle' : 'Show side angle'"
                  [attr.aria-pressed]="activeImage() === index"
                  (click)="activeImage.set(index)"
                >
                  <img [src]="image" alt="" loading="lazy" decoding="async" />
                  <span class="display-type">{{ index === 0 ? '01 / FRONT' : '02 / SIDE' }}</span>
                </button>
              }
            </div>
          </div>

          <div class="regular-pdp__details">
            <span class="regular-pdp__eyebrow display-type">DRIFTRUN / REGULAR LINE</span>
            <h1 id="regular-product-title" class="regular-pdp__title display-type">
              {{ item.name }}
            </h1>
            <p class="regular-pdp__description">{{ item.description }}</p>
            <p class="regular-pdp__price display-type">
              ₹{{ item.price.toLocaleString('en-IN') }}
              <span>INR</span>
            </p>

            <div class="regular-pdp__divider"></div>

            <div class="regular-pdp__size-head">
              <span class="regular-pdp__label display-type">SELECT US MEN'S SIZE</span>
              <details class="regular-pdp__guide">
                <summary>Size guide</summary>
                <p>Choose your usual US men's sneaker size. If between sizes, compare the fit with a pair you already own.</p>
              </details>
            </div>

            <div class="regular-pdp__sizes" role="radiogroup" aria-label="Choose shoe size">
              @for (size of sizes; track size) {
                <button
                  type="button"
                  role="radio"
                  class="regular-pdp__size"
                  [class.is-selected]="selectedSize() === size"
                  [class.is-sold-out]="stockFor(size) === 0"
                  [attr.aria-checked]="selectedSize() === size"
                  [attr.aria-label]="'US ' + size + ', ' + stockFor(size) + ' available'"
                  (click)="selectedSize.set(size)"
                >
                  {{ size }}
                </button>
              }
            </div>

            <p class="regular-pdp__stock" role="status">
              @if (inventoryLoading()) {
                Checking inventory…
              } @else if (inventoryIsLive() && !inventoryIsDemo()) {
                @if (selectedStock() > 0) {
                  {{ selectedStock() }} available in US {{ selectedSize() }}
                } @else {
                  US {{ selectedSize() }} is currently sold out.
                }
              } @else if (inventoryIsLive()) {
                Demo inventory: {{ selectedStock() }} available in US {{ selectedSize() }}.
              } @else {
                Demo stock shown ({{ selectedStock() }} per size); final availability is checked at checkout.
              }
            </p>

            <div class="regular-pdp__actions">
              <button
                type="button"
                class="regular-pdp__buy display-type"
                [disabled]="selectedStock() === 0"
                (click)="buyNow(item)"
              >
                BUY NOW — ₹{{ item.price.toLocaleString('en-IN') }}
              </button>
              <button
                type="button"
                class="regular-pdp__add display-type"
                [disabled]="selectedStock() === 0"
                (click)="addToBag(item)"
              >
                ADD TO BAG
              </button>
            </div>

            @if (justAdded()) {
              <p class="regular-pdp__added" role="status">
                Added {{ item.name }} (US {{ selectedSize() }}) to your bag.
              </p>
            }

            <div class="regular-pdp__facts">
              <div>
                <span class="display-type">01</span>
                <p>Two product angles included for a closer look.</p>
              </div>
              <div>
                <span class="display-type">02</span>
                <p>Bag and checkout use your DRIFTRUN account and order flow.</p>
              </div>
              <div>
                <span class="display-type">03</span>
                <p>Demo inventory is clearly identified until live stock is available.</p>
              </div>
            </div>

            <a class="regular-pdp__back display-type" routerLink="/" fragment="shoes">
              ← BACK TO THE ROTATION
            </a>
          </div>
        </section>
      </main>
    }
  `,
  styles: `
    .regular-pdp {
      min-height: 70vh;
      padding: clamp(18px, 3vw, 36px) clamp(16px, 5vw, 72px) clamp(48px, 7vw, 88px);
      color: var(--color-ink);
      background: var(--color-cream);
    }

    .regular-pdp__breadcrumb {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin: 0 auto clamp(22px, 4vw, 44px);
      max-width: 1440px;
      color: var(--color-ink-muted);
      font-size: 10px;
      letter-spacing: 0.08em;
    }

    .regular-pdp__breadcrumb a:hover,
    .regular-pdp__back:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    .regular-pdp__layout {
      display: grid;
      grid-template-columns: minmax(0, 1.08fr) minmax(320px, 0.92fr);
      gap: clamp(28px, 6vw, 88px);
      align-items: start;
      max-width: 1440px;
      margin: 0 auto;
    }

    .regular-pdp__gallery {
      min-width: 0;
    }

    .regular-pdp__photo {
      position: relative;
      display: grid;
      min-height: clamp(330px, 48vw, 680px);
      place-items: center;
      overflow: hidden;
      background:
        linear-gradient(135deg, color-mix(in srgb, var(--shoe-accent) 9%, white), white 64%);
      border: 1px solid rgba(23, 23, 22, 0.12);
    }

    .regular-pdp__photo img {
      width: 100%;
      height: 100%;
      max-height: 680px;
      object-fit: contain;
      mix-blend-mode: multiply;
      transition: opacity 220ms ease, transform 420ms var(--ease-out-expo);
    }

    .regular-pdp__photo:hover img {
      transform: scale(1.035);
    }

    .regular-pdp__gallery-label,
    .regular-pdp__gallery-count {
      position: absolute;
      z-index: 1;
      color: var(--color-ink);
      font-size: 10px;
      letter-spacing: 0.1em;
    }

    .regular-pdp__gallery-label {
      top: 16px;
      left: 16px;
    }

    .regular-pdp__gallery-count {
      right: 16px;
      bottom: 16px;
    }

    .regular-pdp__angles {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 10px;
    }

    .regular-pdp__angle {
      display: grid;
      grid-template-columns: 76px 1fr;
      align-items: center;
      gap: 12px;
      min-width: 0;
      padding: 6px;
      border: 1px solid rgba(23, 23, 22, 0.24);
      color: var(--color-ink);
      text-align: left;
      cursor: pointer;
    }

    .regular-pdp__angle.is-active {
      border-color: var(--color-ink);
      box-shadow: inset 0 0 0 1px var(--color-ink);
    }

    .regular-pdp__angle img {
      width: 76px;
      aspect-ratio: 1.25;
      object-fit: contain;
      background: white;
    }

    .regular-pdp__angle span {
      font-size: 10px;
      letter-spacing: 0.06em;
    }

    .regular-pdp__details {
      position: sticky;
      top: calc(var(--nav-height) + 24px);
      padding: clamp(4px, 1vw, 12px) 0;
    }

    .regular-pdp__eyebrow,
    .regular-pdp__label {
      font-size: 10px;
      letter-spacing: 0.12em;
    }

    .regular-pdp__eyebrow {
      color: var(--color-ink-muted);
    }

    .regular-pdp__title {
      margin: 16px 0 8px;
      font-size: clamp(38px, 5vw, 70px);
      line-height: 0.92;
      letter-spacing: -0.06em;
    }

    .regular-pdp__description {
      max-width: 46ch;
      color: var(--color-ink-muted);
      font-size: 15px;
      line-height: 1.55;
    }

    .regular-pdp__price {
      margin-top: 20px;
      font-size: 28px;
      letter-spacing: -0.02em;
    }

    .regular-pdp__price span {
      color: var(--color-ink-muted);
      font: 500 10px var(--font-body);
      letter-spacing: 0.1em;
    }

    .regular-pdp__divider {
      height: 1px;
      margin: 22px 0;
      background: rgba(23, 23, 22, 0.24);
    }

    .regular-pdp__size-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 12px;
    }

    .regular-pdp__guide summary {
      color: var(--color-ink-muted);
      font-size: 12px;
      cursor: pointer;
    }

    .regular-pdp__guide p {
      margin-top: 8px;
      max-width: 42ch;
      color: var(--color-ink-muted);
      font-size: 12px;
      line-height: 1.45;
    }

    .regular-pdp__sizes {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
    }

    .regular-pdp__size {
      min-height: 44px;
      border: 1px solid rgba(23, 23, 22, 0.3);
      background: transparent;
      color: var(--color-ink);
      font-size: 13px;
      cursor: pointer;
    }

    .regular-pdp__size.is-selected {
      background: var(--color-ink);
      border-color: var(--color-ink);
      color: var(--color-cream);
    }

    .regular-pdp__size.is-sold-out {
      color: #777;
      text-decoration: line-through;
    }

    .regular-pdp__size.is-selected.is-sold-out {
      color: var(--color-cream);
    }

    .regular-pdp__stock {
      min-height: 20px;
      margin-top: 10px;
      color: var(--color-ink-muted);
      font-size: 12px;
    }

    .regular-pdp__actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 18px;
    }

    .regular-pdp__buy,
    .regular-pdp__add {
      min-height: 52px;
      padding: 12px 14px;
      border: 1.5px solid var(--color-ink);
      font-size: 11px;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: transform 180ms ease, background 180ms ease, color 180ms ease;
    }

    .regular-pdp__buy {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .regular-pdp__add {
      background: transparent;
      color: var(--color-ink);
    }

    .regular-pdp__buy:hover:not(:disabled),
    .regular-pdp__add:hover:not(:disabled) {
      transform: translateY(-2px);
    }

    .regular-pdp__add:hover:not(:disabled) {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .regular-pdp__actions button:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }

    .regular-pdp__added {
      margin-top: 10px;
      color: var(--color-ink-muted);
      font-size: 13px;
    }

    .regular-pdp__facts {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-top: 28px;
      padding-top: 18px;
      border-top: 1px solid rgba(23, 23, 22, 0.24);
    }

    .regular-pdp__facts span {
      font-size: 11px;
      font-weight: 700;
    }

    .regular-pdp__facts p {
      margin-top: 7px;
      color: var(--color-ink-muted);
      font-size: 11px;
      line-height: 1.4;
    }

    .regular-pdp__back {
      display: inline-flex;
      margin-top: 28px;
      font-size: 10px;
      letter-spacing: 0.08em;
    }

    @media (max-width: 800px) {
      .regular-pdp__layout {
        grid-template-columns: minmax(0, 1fr);
        gap: 28px;
      }

      .regular-pdp__details {
        position: static;
      }

      .regular-pdp__photo {
        min-height: clamp(280px, 82vw, 520px);
      }
    }

    @media (max-width: 420px) {
      .regular-pdp__angles {
        grid-template-columns: 1fr;
      }

      .regular-pdp__facts {
        grid-template-columns: 1fr;
      }

      .regular-pdp__actions {
        grid-template-columns: 1fr;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .regular-pdp__photo img,
      .regular-pdp__buy,
      .regular-pdp__add {
        transition: none;
      }
    }
  `,
})
export class RegularProductComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly cart = inject(CartService);
  private readonly title = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  readonly sizes = US_SIZES;
  readonly product = signal<HomeCatalogProduct | null>(null);
  readonly activeImage = signal(0);
  readonly selectedSize = signal(9);
  readonly liveStock = signal<Record<number, number>>({});
  readonly inventoryIsLive = signal(false);
  readonly inventoryIsDemo = signal(true);
  readonly inventoryLoading = signal(true);
  readonly justAdded = signal(false);
  readonly galleryImages = computed(() => {
    const item = this.product();
    return item ? [item.imageUrl, item.sideImageUrl] : [];
  });
  readonly selectedStock = computed(() => this.stockFor(this.selectedSize()));

  private addedTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.addedTimer !== null) clearTimeout(this.addedTimer);
    });
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      const item = HOME_CATALOG.find((candidate) => candidate.slug === slug);
      if (!item) {
        void this.router.navigateByUrl('/not-found');
        return;
      }

      this.product.set(item);
      this.activeImage.set(0);
      this.selectedSize.set(9);
      this.title.setTitle(`${item.name} — DRIFTRUN`);
      void this.loadInventory(item);
    });
  }

  stockFor(size: number): number {
    return this.liveStock()[size] ?? DEMO_STOCK_PER_SIZE;
  }

  addToBag(item: HomeCatalogProduct): void {
    if (this.selectedStock() === 0) return;
    this.cart.addItem({
      productSlug: item.slug,
      productName: item.name,
      colorwayName: `Style ${item.number}`,
      colorwayHex: item.colorHex,
      size: this.selectedSize(),
      price: item.price,
      imageUrl: item.imageUrl,
    });
    this.justAdded.set(true);
    if (this.addedTimer !== null) clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => {
      this.justAdded.set(false);
      this.addedTimer = null;
    }, 2600);
  }

  buyNow(item: HomeCatalogProduct): void {
    this.addToBag(item);
    if (this.selectedStock() > 0) this.cart.openDrawer();
  }

  private async loadInventory(item: HomeCatalogProduct): Promise<void> {
    this.inventoryLoading.set(true);
    this.inventoryIsLive.set(false);
    this.liveStock.set({});

    try {
      const response = await firstValueFrom(
        this.http.get<InventoryProduct>(`${environment.apiUrl}/products/${item.slug}`)
      );
      if (this.product()?.slug !== item.slug) return;
      const colorway = response.colorways?.find(
        (candidate) => candidate.name.toLowerCase() === `style ${item.number}`.toLowerCase()
      );
      if (!colorway?.stockBySize) {
        throw new Error(`Inventory is missing for ${item.slug}.`);
      }

      const stock = Object.fromEntries(
        this.sizes.map((size) => [
          size,
          colorway.stockBySize?.[String(size).replace('.', '_')] ?? 0,
        ])
      );
      this.liveStock.set(stock);
      this.inventoryIsLive.set(true);
      this.inventoryIsDemo.set(response.inventoryMode !== 'LIVE');
    } catch (error: unknown) {
      if (this.product()?.slug === item.slug) {
        console.error(`Unable to load live inventory for ${item.slug}.`, error);
      }
    } finally {
      if (this.product()?.slug === item.slug) this.inventoryLoading.set(false);
    }
  }
}
