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
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CartService } from '../../core/services/cart.service';
import { ScrollService } from '../../core/services/scroll.service';
import { ThemeTintService } from '../../core/services/theme-tint.service';
import { OFFCUT_01 } from '../../data/products.data';
import { ShoeColorway } from '../../models/product.model';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { ShoeAngleViewerComponent } from '../../shared/components/shoe-angle-viewer/shoe-angle-viewer.component';
import { StickerComponent } from '../../shared/components/sticker/sticker.component';
import { MagnetDirective } from '../../shared/directives/magnet.directive';
import { ProductDetailsComponent } from './sections/product-details.component';

interface PairAccessory {
  readonly id: string;
  readonly name: string;
  readonly note: string;
  readonly price: number;
  readonly hex: string;
}

interface SizeChartRow {
  readonly us: number;
  readonly ukInd: number;
  readonly eu: number;
  readonly cm: number;
}

const SIZE_CHART: readonly SizeChartRow[] = [
  { us: 6, ukInd: 5, eu: 38.5, cm: 24.0 },
  { us: 7, ukInd: 6, eu: 40, cm: 25.0 },
  { us: 8, ukInd: 7, eu: 41, cm: 26.0 },
  { us: 8.5, ukInd: 7.5, eu: 42, cm: 26.5 },
  { us: 9, ukInd: 8, eu: 42.5, cm: 27.0 },
  { us: 9.5, ukInd: 8.5, eu: 43, cm: 27.5 },
  { us: 10, ukInd: 9, eu: 44, cm: 28.0 },
  { us: 10.5, ukInd: 9.5, eu: 44.5, cm: 28.5 },
  { us: 11, ukInd: 10, eu: 45, cm: 29.0 },
  { us: 12, ukInd: 11, eu: 46, cm: 30.0 },
];

const STOCK_BY_COLORWAY: Record<string, Record<number, number>> = {
  tomato: { 6: 2, 7.5: 0, 9.5: 2, 11.5: 0 },
  cobalt: { 6.5: 0, 8: 2, 10: 2, 12.5: 0 },
  moss: { 6: 0, 8.5: 2, 10.5: 2, 13: 0 },
};

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    ButtonComponent,
    ShoeAngleViewerComponent,
    StickerComponent,
    MagnetDirective,
    ProductDetailsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="pdp" aria-labelledby="pdp-title">
      <!-- Top Split: Visual Panel + Configurator -->
      <div class="pdp__grid">
        <div
          class="pdp__gallery"
          [class.is-glitching]="colorwayGlitching()"
          [style.background-color]="selectedColorway().bgHex"
        >
          <div class="pdp__gallery-meta">
            <span>{{ product.code }} / {{ product.edition }}</span>
            <span>{{ product.weightGrams }}G &bull; {{ product.dropMm }}MM DROP</span>
          </div>

          <div class="pdp__panel" [style.background-color]="selectedColorway().panelHex">
            <div class="pdp__shoe">
              <app-shoe-angle-viewer
                [imageUrl]="selectedColorway().imageUrl"
                [alt]="product.name + ' in ' + selectedColorway().name"
                [upperHex]="selectedColorway().upperHex"
                [accentHex]="selectedColorway().accentHex"
                [soleHex]="selectedColorway().soleHex"
              />
            </div>
          </div>

          <div class="pdp__quick-sizes" role="group" aria-label="Available quick sizes">
            @for (sz of quickSizes(); track sz) {
              <button
                type="button"
                class="pdp__quick-size display-type"
                [class.is-selected]="selectedSize() === sz"
                [attr.aria-label]="'US ' + sz + ', ' + getStock(sz) + ' available'"
                (click)="selectSize(sz)"
              >
                US {{ sz }}
              </button>
            }
          </div>

          <app-sticker class="pdp__sticker" [text]="product.stickerText" />
        </div>

        <div class="pdp__details">
          <div class="pdp__head">
            <span class="pdp__kicker">{{ product.edition }}</span>
            <div class="pdp__title-row">
              <h1 id="pdp-title" class="pdp__title display-type">{{ product.name }}</h1>
              <span class="pdp__price display-type">₹{{ product.price.toLocaleString('en-IN') }}</span>
            </div>
            <p class="pdp__sub">{{ selectedColorway().name }} &mdash; {{ selectedColorway().tagline }}</p>
          </div>

          <!-- Colorway Swatches -->
          <div class="pdp__block">
            <span class="pdp__label">COLORWAY: {{ selectedColorway().name.toUpperCase() }}</span>
            <div class="swatch-row" role="radiogroup" aria-label="Choose colorway">
              @for (cw of product.colorways; track cw.id) {
                <button
                  type="button"
                  role="radio"
                  class="swatch"
                  [class.is-selected]="selectedColorway().id === cw.id"
                  [attr.aria-checked]="selectedColorway().id === cw.id"
                  [attr.aria-label]="cw.name"
                  (click)="selectColorway(cw)"
                >
                  <span class="swatch__fill" [style.background-color]="cw.upperHex"></span>
                  <span class="swatch__name">{{ cw.name }}</span>
                </button>
              }
            </div>
          </div>

          <!-- Size Selector + Live Batch Scarcity -->
          <div class="pdp__block">
            <div class="pdp__label-row">
              <span class="pdp__label">SIZE (US MEN'S)</span>
              <button type="button" class="size-guide-trigger" (click)="sizeGuideOpen.set(true)">
                Size &amp; Fit Guide (UK/IND · CM)
              </button>
            </div>

            <div class="size-grid" role="radiogroup" aria-label="Choose US size">
              @for (sz of product.sizes; track sz) {
                @let stock = getStock(sz);
                <button
                  type="button"
                  role="radio"
                  class="size-btn"
                  [class.is-selected]="selectedSize() === sz"
                  [class.is-soldout]="stock === 0"
                  [attr.aria-checked]="selectedSize() === sz"
                  (click)="selectSize(sz)"
                >
                  <span>{{ sz }}</span>
                  @if (stock === 0) {
                    <span class="size-btn__tag size-btn__tag--out">OUT</span>
                  } @else if (stock <= 2) {
                    <span class="size-btn__tag size-btn__tag--low">{{ getStock(sz) }} LEFT</span>
                  }
                </button>
              }
            </div>

            @if (selectedStock() > 0 && selectedStock() <= 2) {
              <p class="stock-alert stock-alert--low">
                ● Low batch stock — only {{ selectedStock() }} pairs left in US {{ selectedSize() }} ({{ selectedColorway().name }}).
              </p>
            } @else if (selectedStock() === 0) {
              <div class="waitlist-box">
                <p class="stock-alert stock-alert--out">
                  US {{ selectedSize() }} in {{ selectedColorway().name }} sold through for this batch.
                </p>
                @if (waitlistSaved()) {
                  <p class="waitlist-box__done">
                    ✓ Alert set! We'll notify <strong>{{ waitlistContact }}</strong> as soon as US {{ selectedSize() }} restocks.
                  </p>
                } @else {
                  <form class="waitlist-box__form" (ngSubmit)="submitWaitlist()">
                    <input
                      type="text"
                      name="waitlistContact"
                      [(ngModel)]="waitlistContact"
                      placeholder="Email or +91 WhatsApp number"
                      required
                    />
                    <button type="submit" class="display-type">Notify Me</button>
                  </form>
                }
              </div>
            }
          </div>

          <!-- Dual Primary Actions: Buy Now + Add to Bag -->
          <div class="pdp__cta-block">
            <div class="pdp__cta-row">
              <button
                type="button"
                appMagnet
                class="buy-now-btn display-type"
                [disabled]="selectedStock() === 0"
                (click)="buyNow()"
              >
                <span>
                  {{ selectedStock() === 0 ? 'SOLD OUT IN THIS SIZE' : 'BUY NOW — ₹' + product.price.toLocaleString('en-IN') }}
                </span>
              </button>

              <button
                type="button"
                class="add-bag-btn display-type"
                [disabled]="selectedStock() === 0"
                (click)="addToBag()"
              >
                <span>ADD TO BAG</span>
              </button>
            </div>

            @if (justAdded()) {
              <p class="pdp__added-msg" role="status">
                Added {{ product.name }} ({{ selectedColorway().name }}, US {{ selectedSize() }}) to bag.
              </p>
            }
          </div>

          <!-- Indian Pincode Express Delivery Checker -->
          <div class="pincode-box">
            <span class="pdp__label">CHECK ALL-INDIA EXPRESS DELIVERY</span>
            <form class="pincode-box__form" (ngSubmit)="checkPincode()">
              <input
                type="text"
                name="deliveryPin"
                [(ngModel)]="deliveryPin"
                maxlength="6"
                placeholder="Enter 6-digit PIN (e.g. 700091)"
              />
              <button type="submit" class="display-type">Check</button>
            </form>
            @if (pincodeResult(); as res) {
              <p class="pincode-box__msg" [class.pincode-box__msg--err]="res.error">
                {{ res.message }}
              </p>
            }
          </div>

          <!-- Specs Accordion -->
          <div class="accordion" aria-label="Product specifications">
            @for (spec of product.specs; track spec.title; let i = $index) {
              <div class="accordion__item">
                <button
                  type="button"
                  class="accordion__trigger"
                  [attr.aria-expanded]="openSpecIndex() === i"
                  (click)="toggleSpec(i)"
                >
                  <span>{{ spec.title }}</span>
                  <span class="accordion__icon">{{ openSpecIndex() === i ? '−' : '+' }}</span>
                </button>
                @if (openSpecIndex() === i) {
                  <p
                    class="accordion__body"
                    animate.enter="accordion-enter"
                    animate.leave="accordion-leave"
                  >
                    {{ spec.content }}
                  </p>
                }
              </div>
            }
          </div>
        </div>
      </div>

      <app-product-details />

      <!-- Size & Fit Guide Modal -->
      @if (sizeGuideOpen()) {
        <div
          class="modal-backdrop"
          animate.enter="modal-backdrop-enter"
          animate.leave="modal-backdrop-leave"
          (click)="sizeGuideOpen.set(false)"
          aria-hidden="true"
        ></div>
        <div
          class="size-modal"
          animate.enter="modal-enter"
          animate.leave="modal-leave"
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-title"
        >
          <div class="size-modal__head">
            <div>
              <span class="pdp__kicker">DRIFTRUN FIT LAB</span>
              <h2 id="size-guide-title" class="size-modal__title display-type">Size &amp; Fit Finder</h2>
            </div>
            <button type="button" class="size-modal__close display-type" (click)="sizeGuideOpen.set(false)">
              Close
            </button>
          </div>

          <div class="fit-finder">
            <span class="pdp__label">1-CLICK FIT RECOMMENDER</span>
            <div class="fit-finder__controls">
              <label>
                <span>Foot Length (CM)</span>
                <input
                  type="number"
                  step="0.5"
                  min="23"
                  max="31"
                  [(ngModel)]="footLengthCm"
                  name="footLengthCm"
                />
              </label>
              <label>
                <span>Foot Width</span>
                <select [(ngModel)]="footWidth" name="footWidth">
                  <option value="standard">Standard / Medium</option>
                  <option value="wide">Wide Forefoot (+0.5 US)</option>
                </select>
              </label>
              <button type="button" class="fit-finder__apply display-type" (click)="applyRecommendedSize()">
                Select US {{ recommendedUsSize() }}
              </button>
            </div>
          </div>

          <div class="size-table-wrap">
            <table class="size-table">
              <thead>
                <tr>
                  <th>US Men's</th>
                  <th>UK / IND</th>
                  <th>EU</th>
                  <th>Foot (CM)</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                @for (row of sizeChart; track row.us) {
                  <tr [class.is-rec]="row.us === recommendedUsSize()">
                    <td><strong>US {{ row.us }}</strong></td>
                    <td>UK {{ row.ukInd }}</td>
                    <td>EU {{ row.eu }}</td>
                    <td>{{ row.cm }} cm</td>
                    <td>
                      <button
                        type="button"
                        class="pick-row-btn display-type"
                        (click)="pickSizeFromModal(row.us)"
                      >
                        Pick
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- All-India Delivery, Returns & Refund Strip -->
      <section class="india-policy" aria-labelledby="india-policy-heading">
        <div class="india-policy__head">
          <div>
            <span class="pdp__kicker">PAN-INDIA PROMISE</span>
            <h2 id="india-policy-heading" class="india-policy__title display-type">
              ALL-INDIA DELIVERY, RETURNS &amp; REFUND POLICY.
            </h2>
          </div>
          <a routerLink="/faq" class="india-policy__link">Full FAQ &amp; Policy &rarr;</a>
        </div>

        <div class="india-policy__grid">
          <div class="india-policy__card">
            <strong>Free All-India Express Shipping</strong>
            <p>Tracked delivery across 26,000+ PIN codes. 2&ndash;3 days in metros, 4&ndash;6 days pan-India. UPI, Cards &amp; COD available.</p>
          </div>
          <div class="india-policy__card">
            <strong>15-Day Free Doorstep Exchange &amp; Return</strong>
            <p>Easy size swaps or returns with complimentary doorstep courier pickup on unworn pairs in original packaging.</p>
          </div>
          <div class="india-policy__card">
            <strong>48-Hour Full Refund</strong>
            <p>100% refund credited within 48 hours of pickup scan to your original UPI ID or bank account—zero hidden fees.</p>
          </div>
        </div>
      </section>

      <!-- Pairs Well With -->
      <section class="pairs-section" aria-labelledby="pairs-heading">
        <div class="pairs-section__head">
          <span class="pdp__kicker">STUDIO EXTRAS</span>
          <h2 id="pairs-heading" class="pairs-section__title display-type">PAIRS WELL WITH.</h2>
        </div>

        <div class="pairs-grid">
          @for (item of accessories; track item.id) {
            <div class="pair-card">
              <div class="pair-card__swatch" [style.background-color]="item.hex">
                <span class="pair-card__tag display-type">ACCESSORY</span>
              </div>
              <div class="pair-card__info">
                <div class="pair-card__row">
                  <h3 class="pair-card__name">{{ item.name }}</h3>
                  <span class="pair-card__price display-type">₹{{ item.price.toLocaleString('en-IN') }}</span>
                </div>
                <p class="pair-card__note">{{ item.note }}</p>
                <app-button size="sm" (pressed)="addAccessory(item)">
                  + Add to bag
                </app-button>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Sticky Bottom Quick-Add Bar -->
      @if (showStickyBar()) {
        <div class="sticky-bar" role="region" aria-label="Quick add bar">
          <div class="sticky-bar__info">
            <strong>{{ product.name }}</strong>
            <span>{{ selectedColorway().name }} &bull; US {{ selectedSize() }}</span>
          </div>
          <div class="sticky-bar__actions">
            <span class="display-type">₹{{ product.price.toLocaleString('en-IN') }}</span>
            <app-button size="sm" (pressed)="addToBag()">Add to bag</app-button>
            <button
              type="button"
              class="sticky-buy-btn display-type"
              [disabled]="selectedStock() === 0"
              (click)="buyNow()"
            >
              Buy now
            </button>
          </div>
        </div>
      }
    </article>
  `,
  styles: `
    .pdp {
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .pdp__grid {
      display: grid;
      grid-template-columns: 1fr;
      border-bottom: 1px solid var(--color-ink);
    }

    @media (min-width: 1024px) {
      .pdp__grid {
        grid-template-columns: 1.15fr 1fr;
      }
    }

    .pdp__gallery {
      position: relative;
      padding: var(--space-4) var(--gutter-mobile) var(--space-8);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--space-6);
      transition: background-color 320ms var(--ease-smooth);
    }

    .pdp__gallery::after {
      content: '';
      position: absolute;
      z-index: 4;
      inset: 0;
      pointer-events: none;
      opacity: 0;
      background: repeating-linear-gradient(
        to bottom,
        transparent 0 8px,
        rgba(244, 239, 230, 0.22) 8px 10px
      );
    }

    .pdp__gallery.is-glitching::after {
      animation: colorwayGlitch 460ms steps(2, end) both;
    }

    @keyframes colorwayGlitch {
      0%, 100% { opacity: 0; transform: translateX(0); }
      35% { opacity: 0.75; transform: translateX(-8px); }
      70% { opacity: 0.35; transform: translateX(6px); }
    }

    @media (min-width: 810px) {
      .pdp__gallery {
        padding: var(--space-6) var(--gutter-tablet) var(--space-8);
      }
    }

    @media (min-width: 1024px) {
      .pdp__gallery {
        border-right: 1px solid var(--color-ink);
        min-height: calc(100vh - var(--nav-height));
      }
    }

    .pdp__gallery-meta {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .pdp__panel {
      width: 100%;
      aspect-ratio: 1.4 / 1;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 320ms var(--ease-smooth);
    }

    .pdp__shoe {
      width: 106%;
    }

    .pdp__quick-sizes {
      position: absolute;
      left: var(--gutter-mobile);
      right: var(--gutter-mobile);
      bottom: calc(var(--space-8) + 32px);
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      opacity: 0;
      transform: translateY(8px);
      pointer-events: none;
      transition: opacity 180ms ease, transform 180ms ease;
    }

    .pdp__gallery:hover .pdp__quick-sizes,
    .pdp__gallery:focus-within .pdp__quick-sizes {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    @media (hover: none) {
      .pdp__quick-sizes {
        opacity: 1;
        transform: none;
        pointer-events: auto;
      }
    }

    .pdp__quick-size {
      padding: 6px 9px;
      border: 1px solid var(--color-ink);
      border-radius: 999px;
      background: var(--color-cream);
      color: var(--color-ink);
      font-size: 10px;
      cursor: pointer;
    }

    @media (prefers-reduced-motion: reduce) {
      .pdp__quick-sizes {
        transition: none;
        transform: none;
      }
    }

    .pdp__quick-size.is-selected {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .pdp__sticker {
      align-self: flex-end;
    }

    .pdp__details {
      padding: var(--space-6) var(--gutter-mobile) var(--space-8);
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
    }

    @media (min-width: 810px) {
      .pdp__details {
        padding: var(--space-8) var(--gutter-tablet);
      }
    }

    @media (min-width: 1440px) {
      .pdp__details {
        padding: var(--space-8) var(--gutter-desktop);
      }
    }

    .pdp__kicker {
      display: block;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin-bottom: 4px;
    }

    .pdp__title-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--space-4);
    }

    .pdp__title {
      font-size: clamp(32px, 3.8vw, 52px);
      line-height: 0.95;
    }

    .pdp__price {
      font-size: clamp(22px, 2.4vw, 30px);
    }

    .pdp__sub {
      font-size: 12px;
      font-weight: 500;
      margin-top: 6px;
      opacity: 0.88;
    }

    .pdp__block {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .pdp__label-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
    }

    .pdp__label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .size-guide-trigger {
      font-size: 11px;
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 2px;
      color: var(--color-tomato-deep);
      cursor: pointer;
    }

    .swatch-row {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .swatch {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border: 1px solid rgba(28, 27, 26, 0.35);
      border-radius: var(--radius-sm);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .swatch.is-selected {
      border-color: var(--color-ink);
      background: var(--color-sky);
      color: var(--color-ink);
    }

    .swatch__fill {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1px solid var(--color-ink);
    }

    .size-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: var(--space-2);
    }

    .size-btn {
      padding: 8px 4px;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 12px;
      font-weight: 700;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      cursor: pointer;
      transition: background var(--dur-fast) var(--ease-out-expo);
    }

    .size-btn:hover {
      background: rgba(28, 27, 26, 0.08);
    }

    .size-btn.is-selected {
      background: var(--color-sky);
      color: var(--color-ink);
      box-shadow: inset 0 0 0 1px var(--color-ink);
    }

    .size-btn.is-soldout {
      opacity: 0.58;
      background: rgba(28, 27, 26, 0.05);
    }

    .size-btn__tag {
      font-size: 8px;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 1px 4px;
      border-radius: 2px;
    }

    .size-btn__tag--low {
      background: #D83922;
      color: #F4EFE6;
    }

    .size-btn__tag--out {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .stock-alert {
      font-size: 11px;
      font-weight: 700;
    }

    .stock-alert--low {
      color: #D83922;
    }

    .stock-alert--out {
      color: var(--color-ink);
    }

    .waitlist-box {
      border: 1.5px solid var(--color-ink);
      background: var(--color-cream);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .waitlist-box__form {
      display: flex;
      gap: 8px;
    }

    .waitlist-box__form input {
      flex: 1;
      padding: 8px 10px;
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      font-size: 12px;
    }

    .waitlist-box__form button {
      padding: 8px 14px;
      background: var(--color-ink);
      color: var(--color-cream);
      font-size: 10px;
      cursor: pointer;
    }

    .waitlist-box__done {
      font-size: 11px;
      color: #546136;
    }

    /* High-contrast Dual CTAs */
    .pdp__cta-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-2);
    }

    @media (min-width: 540px) {
      .pdp__cta-row {
        grid-template-columns: 1.35fr 1fr;
      }
    }

    .buy-now-btn {
      width: 100%;
      padding: 15px 18px;
      background: var(--color-tomato);
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 12px;
      letter-spacing: 0.02em;
      cursor: pointer;
      transition: background var(--dur-fast) var(--ease-out-expo), transform var(--dur-fast) var(--ease-spring);
    }

    .buy-now-btn:hover:not(:disabled) {
      background: var(--color-sky);
    }

    .buy-now-btn:disabled,
    .add-bag-btn:disabled,
    .sticky-buy-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .add-bag-btn {
      width: 100%;
      padding: 15px 18px;
      background: var(--color-cream);
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 12px;
      letter-spacing: 0.02em;
      cursor: pointer;
      transition: background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) ease;
    }

    .add-bag-btn:hover:not(:disabled) {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .pdp__added-msg {
      margin-top: var(--space-2);
      font-size: 11px;
      font-weight: 700;
      color: var(--color-tomato-deep);
    }

    /* Pincode Checker */
    .pincode-box {
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .pincode-box__form {
      display: flex;
      gap: 8px;
    }

    .pincode-box__form input {
      flex: 1;
      padding: 8px 10px;
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      font-size: 12px;
    }

    .pincode-box__form button {
      padding: 8px 14px;
      background: var(--color-ink);
      color: var(--color-cream);
      border-radius: var(--radius-sm);
      font-size: 10px;
      cursor: pointer;
    }

    .pincode-box__msg {
      font-size: 11px;
      font-weight: 600;
      color: #546136;
    }

    .pincode-box__msg--err {
      color: #D83922;
    }

    /* Size Guide Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--z-drawer);
      background: rgba(28, 27, 26, 0.52);
    }

    .size-modal {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: calc(var(--z-drawer) + 1);
      width: min(560px, 92vw);
      max-height: 86vh;
      overflow-y: auto;
      background: var(--color-cream);
      border: 1.5px solid var(--color-ink);
      padding: var(--space-5);
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .size-modal__head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--color-ink);
      padding-bottom: 10px;
    }

    .size-modal__title {
      font-size: 22px;
      line-height: 1.05;
    }

    .size-modal__close {
      padding: 6px 12px;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 10px;
      cursor: pointer;
    }

    .fit-finder {
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .fit-finder__controls {
      display: grid;
      grid-template-columns: 1fr 1.2fr auto;
      gap: 8px;
      align-items: end;
    }

    @media (max-width: 560px) {
      .fit-finder__controls {
        grid-template-columns: 1fr;
      }
    }

    .fit-finder__controls label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 10px;
      font-weight: 700;
    }

    .fit-finder__controls input,
    .fit-finder__controls select {
      padding: 8px;
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      font-size: 12px;
    }

    .fit-finder__apply {
      padding: 9px 12px;
      background: var(--color-tomato);
      color: var(--color-ink);
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 10px;
      cursor: pointer;
    }

    .size-table-wrap {
      overflow-x: auto;
    }

    .size-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }

    .size-table th,
    .size-table td {
      padding: 8px 10px;
      border-bottom: 1px solid rgba(28, 27, 26, 0.2);
      text-align: left;
    }

    .size-table tr.is-rec {
      background: var(--color-sky);
    }

    .pick-row-btn {
      padding: 4px 10px;
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      font-size: 10px;
      cursor: pointer;
    }

    /* Specs Accordion */
    .accordion {
      border-top: 1px solid var(--color-ink);
    }

    .accordion__item {
      border-bottom: 1px solid var(--color-ink);
    }

    .accordion__trigger {
      width: 100%;
      padding: 14px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      font-weight: 700;
      text-align: left;
    }

    .accordion__icon {
      font-size: 16px;
      line-height: 1;
    }

    .accordion__body {
      padding-bottom: 14px;
      font-size: 12px;
      line-height: 1.5;
      opacity: 0.88;
    }

    /* All-India Policy Section */
    .india-policy {
      padding: var(--space-10) var(--gutter-mobile);
      border-bottom: 1px solid var(--color-ink);
      background: #EFE9DD;
    }

    @media (min-width: 810px) {
      .india-policy {
        padding: var(--space-12) var(--gutter-tablet);
      }
    }

    @media (min-width: 1440px) {
      .india-policy {
        padding: var(--space-12) var(--gutter-desktop);
      }
    }

    .india-policy__head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: var(--space-3);
      margin-bottom: var(--space-6);
    }

    .india-policy__title {
      font-size: clamp(22px, 2.8vw, 34px);
      line-height: 1;
    }

    .india-policy__link {
      font-size: 12px;
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .india-policy__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);
    }

    @media (min-width: 900px) {
      .india-policy__grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .india-policy__card {
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      padding: var(--space-5);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .india-policy__card strong {
      font-size: 13px;
      font-weight: 700;
    }

    .india-policy__card p {
      font-size: 12px;
      line-height: 1.5;
      opacity: 0.88;
    }

    /* Pairs Well With */
    .pairs-section {
      padding: var(--space-10) var(--gutter-mobile) var(--space-16);
    }

    @media (min-width: 810px) {
      .pairs-section {
        padding: var(--space-12) var(--gutter-tablet) var(--space-16);
      }
    }

    @media (min-width: 1440px) {
      .pairs-section {
        padding: var(--space-14) var(--gutter-desktop) var(--space-16);
      }
    }

    .pairs-section__head {
      margin-bottom: var(--space-6);
    }

    .pairs-section__title {
      font-size: clamp(24px, 3vw, 38px);
      line-height: 0.98;
    }

    .pairs-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);
    }

    @media (min-width: 810px) {
      .pairs-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    .pair-card {
      border: 1px solid var(--color-ink);
      display: grid;
      grid-template-columns: 120px 1fr;
    }

    .pair-card__swatch {
      padding: var(--space-3);
      border-right: 1px solid var(--color-ink);
      display: flex;
      align-items: flex-end;
    }

    .pair-card__tag {
      font-size: 9px;
      background: var(--color-cream);
      padding: 3px 6px;
      border: 1px solid var(--color-ink);
    }

    .pair-card__info {
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .pair-card__row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }

    .pair-card__name {
      font-size: 13px;
      font-weight: 700;
    }

    .pair-card__price {
      font-size: 12px;
    }

    .pair-card__note {
      font-size: 11px;
      opacity: 0.82;
      margin-bottom: 4px;
    }

    /* Sticky Action Bar */
    .sticky-bar {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: var(--z-nav);
      background: var(--color-cream);
      border-top: 1px solid var(--color-ink);
      padding: 10px var(--gutter-mobile);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }

    @media (min-width: 810px) {
      .sticky-bar {
        padding: 10px var(--gutter-tablet);
      }
    }

    @media (min-width: 1440px) {
      .sticky-bar {
        padding: 10px var(--gutter-desktop);
      }
    }

    .sticky-bar__info {
      display: flex;
      flex-direction: column;
      font-size: 11px;
    }

    .sticky-bar__actions {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .sticky-buy-btn {
      padding: 7px 14px;
      background: var(--color-tomato);
      color: var(--color-ink);
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 11px;
      cursor: pointer;
    }
  `,
})
export class ProductComponent implements OnInit {
  private readonly cart = inject(CartService);
  private readonly scroll = inject(ScrollService);
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly tint = inject(ThemeTintService);
  private readonly destroyRef = inject(DestroyRef);
  private colorwayGlitchTimer: ReturnType<typeof setTimeout> | null = null;

  readonly liveStockMap = signal<Record<string, Record<string, number>>>({});

  readonly product = OFFCUT_01;
  readonly sizeChart = SIZE_CHART;
  readonly selectedColorway = signal<ShoeColorway>(OFFCUT_01.colorways[0]);
  readonly selectedSize = signal<number>(9);
  readonly openSpecIndex = signal<number | null>(0);
  readonly justAdded = signal<boolean>(false);
  readonly colorwayGlitching = signal<boolean>(false);

  readonly sizeGuideOpen = signal<boolean>(false);
  footLengthCm = 27.0;
  footWidth: 'standard' | 'wide' = 'standard';

  deliveryPin = '';
  readonly pincodeResult = signal<{ message: string; error: boolean } | null>(null);

  waitlistContact = '';
  readonly waitlistSaved = signal<boolean>(false);

  readonly showStickyBar = computed(() => this.scroll.scrollY() > 420);

  readonly selectedStock = computed(() => this.getStock(this.selectedSize()));
  readonly quickSizes = computed(() => this.product.sizes.filter((size) => this.getStock(size) > 0));

  readonly accessories: readonly PairAccessory[] = [
    {
      id: 'ribbed-crew-socks',
      name: 'Heavy Rib Studio Socks (2-Pack)',
      note: 'Unbleached combed cotton with cushioned heel.',
      price: 399,
      hex: '#EAE4D7',
    },
    {
      id: 'flat-chalk-laces',
      name: 'Spare Woven Laces — Chalk / Tomato',
      note: '120cm waxed cotton flat laces with dipped tips.',
      price: 249,
      hex: '#A6DCF0',
    },
  ];

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const colorId = params.get('color');
      if (colorId) {
        const match = this.product.colorways.find((c) => c.id === colorId);
        if (match) {
          this.selectedColorway.set(match);
          this.tint.setTint(match.id);
        }
      } else {
        this.tint.setTint(this.selectedColorway().id);
      }
      const size = Number(params.get('size'));
      if (this.product.sizes.includes(size)) this.selectedSize.set(size);
    });
    this.destroyRef.onDestroy(() => {
      if (this.colorwayGlitchTimer) clearTimeout(this.colorwayGlitchTimer);
    });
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
      // Fallback to local batch stock map if backend is unreachable
    }
  }

  getStock(size: number): number {
    const cwKey = this.selectedColorway().name.toLowerCase();
    const sizeKey = String(size).replace('.', '_');
    const live = this.liveStockMap()[cwKey]?.[sizeKey];
    if (typeof live === 'number') {
      return live;
    }
    const map = STOCK_BY_COLORWAY[this.selectedColorway().id] ?? {};
    return map[size] ?? 6;
  }

  selectColorway(cw: ShoeColorway): void {
    if (cw.id === this.selectedColorway().id) return;
    this.selectedColorway.set(cw);
    this.tint.setTint(cw.id);
    this.waitlistSaved.set(false);
    this.colorwayGlitching.set(true);
    if (this.colorwayGlitchTimer) clearTimeout(this.colorwayGlitchTimer);
    this.colorwayGlitchTimer = setTimeout(() => {
      this.colorwayGlitching.set(false);
      this.colorwayGlitchTimer = null;
    }, 500);
  }

  selectSize(sz: number): void {
    this.selectedSize.set(sz);
    this.waitlistSaved.set(false);
  }

  recommendedUsSize(): number {
    const base =
      SIZE_CHART.find((r) => r.cm >= this.footLengthCm)?.us ??
      SIZE_CHART[SIZE_CHART.length - 1].us;
    if (this.footWidth === 'wide') {
      const idx = this.product.sizes.indexOf(base);
      return idx !== -1 && idx + 1 < this.product.sizes.length
        ? this.product.sizes[idx + 1]
        : base;
    }
    return base;
  }

  applyRecommendedSize(): void {
    this.selectSize(this.recommendedUsSize());
    this.sizeGuideOpen.set(false);
  }

  pickSizeFromModal(usSize: number): void {
    this.selectSize(usSize);
    this.sizeGuideOpen.set(false);
  }

  checkPincode(): void {
    const clean = this.deliveryPin.replace(/\D/g, '');
    if (clean.length !== 6 || clean.startsWith('0')) {
      this.pincodeResult.set({
        message: 'Enter a valid 6-digit Indian PIN code.',
        error: true,
      });
      return;
    }
    const metroPrefixes = ['11', '40', '56', '60', '70', '50', '38', '41'];
    const isMetro = metroPrefixes.some((p) => clean.startsWith(p));
    this.pincodeResult.set({
      message: isMetro
        ? `✓ Express Metro Dispatch to ${clean}: arrives in 2–3 business days · Free Shipping & COD available.`
        : `✓ Pan-India Tracked Dispatch to ${clean}: arrives in 4–5 business days · Free Shipping & COD available.`,
      error: false,
    });
  }

  submitWaitlist(): void {
    if (!this.waitlistContact.trim()) return;
    this.waitlistSaved.set(true);
  }

  toggleSpec(index: number): void {
    this.openSpecIndex.update((cur) => (cur === index ? null : index));
  }

  private pushCurrentPair(): void {
    if (this.selectedStock() === 0) return;
    const cw = this.selectedColorway();
    this.cart.addItem({
      productSlug: this.product.slug,
      productName: this.product.name,
      colorwayName: cw.name,
      colorwayHex: cw.upperHex,
      size: this.selectedSize(),
      price: this.product.price,
      imageUrl: cw.imageUrl,
    });
  }

  addToBag(): void {
    this.pushCurrentPair();
    this.justAdded.set(true);
    setTimeout(() => this.justAdded.set(false), 2600);
  }

  buyNow(): void {
    this.pushCurrentPair();
    this.cart.openDrawer();
  }

  addAccessory(item: PairAccessory): void {
    this.cart.addItem({
      productSlug: item.id,
      productName: item.name,
      colorwayName: 'One Size',
      colorwayHex: item.hex,
      size: 0,
      price: item.price,
      imageUrl: '',
    });
  }
}
