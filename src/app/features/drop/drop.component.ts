import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CartService } from '../../core/services/cart.service';
import { OFFCUT_01 } from '../../data/products.data';
import { MarqueeComponent } from '../../shared/components/marquee/marquee.component';
import { ShoeAngleViewerComponent } from '../../shared/components/shoe-angle-viewer/shoe-angle-viewer.component';
import { StitchLineComponent } from '../../shared/components/stitch-line/stitch-line.component';
import { MagnetDirective } from '../../shared/directives/magnet.directive';
import { StampFeedbackDirective } from '../../shared/directives/stamp-feedback.directive';

@Component({
  selector: 'app-drop',
  standalone: true,
  imports: [
    RouterLink,
    MarqueeComponent,
    ShoeAngleViewerComponent,
    StitchLineComponent,
    MagnetDirective,
    StampFeedbackDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Drop Poster Hero -->
    <section class="drop-hero" data-reveal-exit>
      <span class="drop-kicker display-type">EDITION 01 · RELEASE 001</span>
      <h1 class="drop-title display-type">THE OFFCUT 01 DROP</h1>
      <p class="drop-sub">
        Three colorways cut from studio offcuts. ₹{{ product.price.toLocaleString('en-IN') }} per pair.
      </p>
      <a routerLink="/product/offcut-01" class="drop-cta display-type" appMagnet>
        SHOP NOW — ₹{{ product.price.toLocaleString('en-IN') }}
      </a>
    </section>

    <app-marquee
      text="OFFCUT 01 · DROP 001 · THREE COLORWAYS · LIVE SIZE AVAILABILITY · ALL-INDIA DISPATCH ·"
    />

    <app-stitch-line />

    <!-- 2. Three Colorway Chapters (Sticky Stacked) -->
    <section class="chapters" aria-label="Colorway chapters">
      @for (cw of product.colorways; track cw.id; let i = $index) {
        <article class="chapter" data-reveal-item [style.background-color]="cw.bgHex">
          <div class="chapter__info">
            <span class="chapter__num display-type">0{{ i + 1 }} / 03</span>
            <h2 class="chapter__name display-type">{{ cw.name.toUpperCase() }}</h2>
            <p class="chapter__tag">{{ cw.tagline }}</p>
            <a
              [routerLink]="['/product/offcut-01']"
              [queryParams]="{ color: cw.id }"
              class="chapter__link display-type"
            >
              SELECT {{ cw.name.toUpperCase() }} →
            </a>
            <div class="chapter__quick-sizes" aria-label="Available quick sizes">
              @for (sz of product.sizes; track sz) {
                @if (getStock(sz, cw) > 0) {
                  <a
                    [routerLink]="['/product/offcut-01']"
                    [queryParams]="{ color: cw.id, size: sz }"
                    class="chapter__quick-size display-type"
                    [attr.aria-label]="'US ' + sz + ', ' + getStock(sz, cw) + ' available'"
                  >
                    US {{ sz }}
                  </a>
                }
              }
            </div>
          </div>
          <div
            class="chapter__art"
            data-cursor="VIEW"
            role="link"
            tabindex="-1"
            (click)="openProduct(cw.id)"
            (keydown.enter)="openProduct(cw.id)"
          >
            <app-shoe-angle-viewer
              [imageUrl]="cw.dropImageUrl"
              [alt]="cw.name"
              [upperHex]="cw.upperHex"
              [accentHex]="cw.accentHex"
              [soleHex]="cw.soleHex"
            />
          </div>
        </article>
      }
    </section>

    <app-stitch-line />

    <!-- 3. Compare Colorways Table -->
    <section class="drop-sec" aria-labelledby="compare-heading" data-reveal-stagger="0.08">
      <h2 id="compare-heading" class="sec-title display-type">COMPARE COLORWAYS</h2>
      <div class="table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>COLORWAY</th>
              <th>UPPER</th>
              <th>FOXING</th>
              <th>PRICE</th>
            </tr>
          </thead>
          <tbody>
            @for (cw of product.colorways; track cw.id) {
              <tr data-reveal-item>
                <td class="display-type">{{ cw.name }}</td>
                <td>{{ cw.tagline }}</td>
                <td>Chalk Vulcanized</td>
                <td class="display-type">₹{{ product.price.toLocaleString('en-IN') }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <app-stitch-line />

    <!-- 4. Live Size Availability Wall from MongoDB -->
    <section class="drop-sec" aria-labelledby="wall-heading">
      <div class="wall-head">
        <h2 id="wall-heading" class="sec-title display-type">LIVE SIZE AVAILABILITY</h2>
        <div class="wall-tabs">
          @for (cw of product.colorways; track cw.id) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="selectedCw().id === cw.id"
              class="wall-tab display-type"
              [class.is-active]="selectedCw().id === cw.id"
              (click)="selectedCw.set(cw)"
            >
              {{ cw.name }}
            </button>
          }
        </div>
      </div>

      @for (cw of [selectedCw()]; track cw.id) {
        <div class="size-wall" animate.enter="tab-enter" animate.leave="tab-leave">
          @for (sz of product.sizes; track sz) {
            <div class="wall-cell" [class.is-out]="getStock(sz, cw) === 0">
              <span class="wall-cell__size display-type">US {{ sz }}</span>
              <span class="wall-cell__qty">
                {{ getStock(sz, cw) === 0 ? 'SOLD OUT' : getStock(sz, cw) + ' LEFT' }}
              </span>
            </div>
          }
        </div>
      }
    </section>

    <app-stitch-line />

    <!-- 5. Build-Your-Bundle Strip -->
    <section class="bundle-strip" aria-labelledby="bundle-heading">
      <div>
        <span class="drop-kicker display-type">UNLOCK DRIFT50 (50% OFF ≥ ₹2,500)</span>
        <h2 id="bundle-heading" class="sec-title display-type">BUILD YOUR STUDIO KIT</h2>
        <p class="bundle-copy">
          Pair Offcut 01 (₹1,799) with Heavy Rib Socks (₹399) + Spare Laces (₹249) + 1 more pair or essential to cross ₹2,500.
        </p>
      </div>
      <button type="button" class="drop-cta display-type" appStampFeedback (click)="addBundle()">
        + ADD SOCKS &amp; LACES (₹648)
      </button>
    </section>

    <!-- 6. Shipping & Payment Facts -->
    <section class="facts-grid" aria-label="Shipping and payment facts">
      <div class="fact-card">
        <h3 class="display-type">ALL-INDIA DISPATCH</h3>
        <p>Tracked courier across serviceable Indian pincodes.</p>
      </div>
      <div class="fact-card">
        <h3 class="display-type">UPI · CARD · COD</h3>
        <p>Instant Razorpay checkout or Cash on Delivery.</p>
      </div>
      <div class="fact-card">
        <h3 class="display-type">SELF-SERVICE CANCEL</h3>
        <p>Cancel directly from /account before dispatch.</p>
      </div>
    </section>

    <!-- 7. Closing CTA -->
    <section class="drop-close">
      <h2 class="drop-close__title display-type">READY FOR LOOSE PLANS?</h2>
      <a routerLink="/product/offcut-01" class="drop-cta display-type" appMagnet>
        GO TO PRODUCT PAGE
      </a>
    </section>
  `,
  styles: `
    .drop-hero {
      padding: clamp(48px, 8vw, 96px) clamp(16px, 4vw, 64px);
      background: var(--color-ink);
      color: var(--color-cream);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .drop-kicker {
      font-size: 11px;
      letter-spacing: 0.14em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .drop-title {
      margin: 0;
      font-size: clamp(36px, 8vw, 96px);
      line-height: 0.92;
    }

    .drop-sub {
      margin: 0;
      font-size: 15px;
      max-width: 42ch;
    }

    .drop-cta {
      display: inline-block;
      padding: 14px 24px;
      border: 1.5px solid var(--color-cream);
      border-radius: var(--radius-sm);
      background: var(--workshop-accent, var(--color-tomato));
      color: var(--color-cream);
      font-size: 12px;
      letter-spacing: 0.08em;
      text-decoration: none;
      cursor: pointer;
    }

    .chapters {
      display: flex;
      flex-direction: column;
    }

    .chapter {
      position: sticky;
      top: var(--nav-height);
      min-height: 70vh;
      padding: clamp(28px, 5vw, 64px) clamp(16px, 4vw, 64px);
      border-bottom: 1.5px solid var(--color-ink);
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
      align-items: center;
    }

    @media (min-width: 860px) {
      .chapter {
        grid-template-columns: 1fr 1.1fr;
      }
    }

    .chapter__num {
      font-size: 12px;
      letter-spacing: 0.1em;
    }

    .chapter__name {
      margin: 8px 0;
      font-size: clamp(32px, 5vw, 60px);
      line-height: 0.95;
    }

    .chapter__tag {
      margin: 0 0 20px;
      font-size: 14px;
    }

    .chapter__link {
      display: inline-block;
      padding: 10px 16px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      color: var(--color-ink);
      font-size: 12px;
      text-decoration: none;
    }

    .chapter__quick-sizes {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 12px;
      opacity: 0;
      transform: translateY(8px);
      pointer-events: none;
      transition: opacity 180ms ease, transform 180ms ease;
    }

    .chapter:hover .chapter__quick-sizes,
    .chapter:focus-within .chapter__quick-sizes {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    @media (hover: none) {
      .chapter__quick-sizes {
        opacity: 1;
        transform: none;
        pointer-events: auto;
      }
    }

    .chapter__quick-size {
      padding: 6px 9px;
      border: 1px solid var(--color-ink);
      border-radius: 999px;
      background: var(--color-cream);
      color: var(--color-ink);
      font-size: 10px;
      text-decoration: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .chapter__quick-sizes {
        transition: none;
        transform: none;
      }
    }

    .drop-sec {
      padding: clamp(36px, 5vw, 64px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
    }

    .sec-title {
      margin: 0 0 18px;
      font-size: clamp(24px, 4vw, 42px);
    }

    .table-wrap {
      overflow-x: auto;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
    }

    .compare-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      text-align: left;
    }

    .compare-table th,
    .compare-table td {
      padding: 12px 16px;
      border-bottom: 1px solid rgba(28, 27, 26, 0.2);
    }

    .compare-table th {
      background: var(--color-ink);
      color: var(--color-cream);
      font-size: 11px;
      letter-spacing: 0.08em;
    }

    .wall-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .wall-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .wall-tab {
      padding: 8px 12px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 11px;
      cursor: pointer;
      transition: background 180ms ease, color 180ms ease;
    }

    .wall-tab.is-active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .tab-enter {
      animation: tabIn 180ms var(--ease-out-expo) both;
    }

    .tab-leave {
      animation: tabOut 130ms ease-in both;
    }

    @keyframes tabIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes tabOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(-4px); }
    }

    .size-wall {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
      gap: 10px;
    }

    .wall-cell {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 12px;
      background: #FAF6EE;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .wall-cell.is-out {
      opacity: 0.45;
    }

    .wall-cell__size {
      font-size: 15px;
    }

    .wall-cell__qty {
      font-size: 11px;
      font-weight: 700;
      color: var(--color-olive, #546136);
    }

    .bundle-strip {
      padding: clamp(32px, 5vw, 56px) clamp(16px, 4vw, 64px);
      background: var(--workshop-soft, #F7DFDA);
      border-top: 1.5px solid var(--color-ink);
      border-bottom: 1.5px solid var(--color-ink);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }

    .bundle-copy {
      margin: 0;
      max-width: 48ch;
      font-size: 14px;
    }

    .facts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      border-bottom: 1.5px solid var(--color-ink);
    }

    .fact-card {
      padding: 28px clamp(16px, 4vw, 40px);
      border-right: 1px solid rgba(28, 27, 26, 0.2);
      background: var(--color-cream);
    }

    .fact-card h3 {
      margin: 0 0 8px;
      font-size: 16px;
    }

    .fact-card p {
      margin: 0;
      font-size: 13px;
    }

    .drop-close {
      padding: clamp(48px, 7vw, 88px) 16px;
      background: var(--color-ink);
      color: var(--color-cream);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }

    .drop-close__title {
      margin: 0;
      font-size: clamp(28px, 5vw, 56px);
    }
  `,
})
export class DropComponent implements OnInit {
  readonly product = OFFCUT_01;
  readonly selectedCw = signal(OFFCUT_01.colorways[0]);
  readonly liveStockMap = signal<Record<string, Record<string, number>>>({});

  private readonly http = inject(HttpClient);
  private readonly cart = inject(CartService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.fetchLiveStock();
  }

  private async fetchLiveStock(): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.get<{
          colorways?: Array<{ name: string; stockBySize?: Record<string, number> }>;
        }>(`${environment.apiUrl}/products/offcut-01`)
      );
      if (res?.colorways) {
        const next: Record<string, Record<string, number>> = {};
        for (const cw of res.colorways) {
          if (cw.name && cw.stockBySize) {
            next[cw.name.toLowerCase()] = cw.stockBySize;
          }
        }
        this.liveStockMap.set(next);
      }
    } catch {
      // Fallback to default 12 pairs if backend is offline
    }
  }

  getStock(size: number, colorway = this.selectedCw()): number {
    const cwKey = colorway.name.toLowerCase();
    const sizeKey = String(size).replace('.', '_');
    const live = this.liveStockMap()[cwKey]?.[sizeKey];
    return typeof live === 'number' ? live : 12;
  }

  openProduct(colorwayId: string): void {
    void this.router.navigate(['/product/offcut-01'], { queryParams: { color: colorwayId } });
  }

  addBundle(): void {
    this.cart.addItem({
      productSlug: 'ribbed-crew-socks',
      productName: 'Heavy Rib Studio Socks (2-Pack)',
      colorwayName: 'One Size',
      colorwayHex: '#EAE4D7',
      size: 0,
      price: 399,
      imageUrl: '',
    });
    this.cart.addItem({
      productSlug: 'flat-chalk-laces',
      productName: 'Spare Woven Laces — Chalk / Tomato',
      colorwayName: 'One Size',
      colorwayHex: '#D83922',
      size: 0,
      price: 249,
      imageUrl: '',
    });
  }
}
