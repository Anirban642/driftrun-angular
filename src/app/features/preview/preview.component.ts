import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OFFCUT_01 } from '../../data/products.data';
import { ShoeAngleViewerComponent } from '../../shared/components/shoe-angle-viewer/shoe-angle-viewer.component';
import { StitchLineComponent } from '../../shared/components/stitch-line/stitch-line.component';
import { StampFeedbackDirective } from '../../shared/directives/stamp-feedback.directive';

const LACES = [
  { id: 'chalk-tomato', name: 'Chalk / Tomato Laces', hex: '#D83922', price: 249 },
  { id: 'putty-cobalt', name: 'Putty / Cobalt Laces', hex: '#1B50C2', price: 249 },
  { id: 'bone-moss', name: 'Bone / Moss Laces', hex: '#546136', price: 249 },
];

const SOCKS = [
  { id: 'unbleached', name: 'Heavy Rib Studio Socks (2-Pack)', hex: '#EAE4D7', price: 399 },
  { id: 'ink', name: 'Heavy Rib Ink Socks (2-Pack)', hex: '#1C1B1A', price: 399 },
];

@Component({
  selector: 'app-preview',
  standalone: true,
  imports: [RouterLink, ShoeAngleViewerComponent, StitchLineComponent, StampFeedbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="studio-hero" data-reveal-exit>
      <span class="studio-kicker display-type">WORKSHOP STYLING STUDIO</span>
      <h1 class="studio-title display-type">MIX YOUR OFFCUT KIT</h1>
      <p class="studio-sub">Pair your colorway, laces, and studio socks, then add the full combo to your bag.</p>
    </section>

    <app-stitch-line />

    <section class="studio-board" data-reveal="fade-right">
      <div class="studio-stage" [style.background-color]="selectedCw().bgHex">
        <span class="studio-stage__tag display-type">{{ selectedCw().name }}</span>
        <app-shoe-angle-viewer
          [imageUrl]="selectedCw().imageUrl"
          [angleImages]="selectedCw().angleImages ?? []"
          [alt]="selectedCw().name"
          [upperHex]="selectedCw().upperHex"
          [accentHex]="selectedCw().accentHex"
          [soleHex]="selectedCw().soleHex"
        />
        <div class="studio-stage__mix">
          <span class="mix-chip">
            <span class="mix-dot" [style.background-color]="selectedLace().hex"></span>
            {{ selectedLace().name }}
          </span>
          <span class="mix-chip">
            <span class="mix-dot" [style.background-color]="selectedSock().hex"></span>
            {{ selectedSock().name }}
          </span>
        </div>
      </div>

      <div class="studio-controls">
        <div class="ctrl-group">
          <span class="ctrl-label display-type">01 · COLORWAY (₹1,799)</span>
          <div class="ctrl-row">
            @for (cw of product.colorways; track cw.id) {
              <button
                type="button"
                class="ctrl-btn display-type"
                [class.is-active]="selectedCw().id === cw.id"
                (click)="selectedCw.set(cw)"
              >
                {{ cw.name }}
              </button>
            }
          </div>
        </div>

        <div class="ctrl-group">
          <span class="ctrl-label display-type">02 · US SIZE</span>
          <div class="ctrl-row">
            @for (sz of sizes; track sz) {
              <button
                type="button"
                class="ctrl-btn display-type"
                [class.is-active]="selectedSize() === sz"
                (click)="selectedSize.set(sz)"
              >
                {{ sz }}
              </button>
            }
          </div>
        </div>

        <div class="ctrl-group">
          <span class="ctrl-label display-type">03 · LACES (₹249)</span>
          <div class="ctrl-row">
            @for (l of laces; track l.id) {
              <button
                type="button"
                class="ctrl-btn display-type"
                [class.is-active]="selectedLace().id === l.id"
                (click)="selectedLace.set(l)"
              >
                {{ l.name }}
              </button>
            }
          </div>
        </div>

        <div class="ctrl-group">
          <span class="ctrl-label display-type">04 · SOCKS (₹399)</span>
          <div class="ctrl-row">
            @for (s of socks; track s.id) {
              <button
                type="button"
                class="ctrl-btn display-type"
                [class.is-active]="selectedSock().id === s.id"
                (click)="selectedSock.set(s)"
              >
                {{ s.name }}
              </button>
            }
          </div>
        </div>

        <div class="studio-summary">
          <div class="studio-summary__row display-type">
            <span>COMBO TOTAL</span>
            <span>₹{{ comboTotal().toLocaleString('en-IN') }}</span>
          </div>
          <button
            type="button"
            class="studio-add display-type"
            appStampFeedback
            (click)="addComboToBag()"
          >
            + ADD FULL COMBO TO BAG
          </button>
          <a routerLink="/product/offcut-01" class="studio-link display-type">
            OR VIEW SINGLE PAIR →
          </a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .studio-hero {
      padding: clamp(36px, 6vw, 72px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
    }

    .studio-kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .studio-title {
      margin: 6px 0 10px;
      font-size: clamp(32px, 5vw, 60px);
      line-height: 0.95;
    }

    .studio-sub {
      margin: 0;
      font-size: 14px;
      max-width: 44ch;
    }

    .studio-board {
      padding: clamp(24px, 5vw, 56px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      display: grid;
      grid-template-columns: 1fr;
      gap: 28px;
      align-items: start;
    }

    @media (min-width: 900px) {
      .studio-board {
        grid-template-columns: 1.1fr 1fr;
      }
    }

    .studio-stage {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      transition: background-color 300ms ease;
    }

    .studio-stage__tag {
      font-size: 12px;
      letter-spacing: 0.08em;
    }

    .studio-stage__mix {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .mix-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 11px;
    }

    .mix-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 1px solid var(--color-ink);
    }

    .studio-controls {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .ctrl-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .ctrl-label {
      font-size: 11px;
      letter-spacing: 0.08em;
    }

    .ctrl-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .ctrl-btn {
      padding: 8px 12px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      color: var(--color-ink);
      font-size: 11px;
      cursor: pointer;
    }

    .ctrl-btn.is-active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .studio-summary {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 18px;
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .studio-summary__row {
      display: flex;
      justify-content: space-between;
      font-size: 16px;
    }

    .studio-add {
      padding: 14px 20px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--workshop-accent, var(--color-tomato));
      color: var(--color-cream);
      font-size: 12px;
      letter-spacing: 0.06em;
      cursor: pointer;
    }

    .studio-link {
      font-size: 11px;
      color: var(--color-ink);
      text-decoration: underline;
    }
  `,
})
export class PreviewComponent {
  readonly product = OFFCUT_01;
  readonly sizes = [7, 8, 9, 10, 11];
  readonly laces = LACES;
  readonly socks = SOCKS;

  readonly selectedCw = signal(OFFCUT_01.colorways[0]);
  readonly selectedSize = signal(9);
  readonly selectedLace = signal(LACES[0]);
  readonly selectedSock = signal(SOCKS[0]);

  readonly comboTotal = computed(
    () => this.product.price + this.selectedLace().price + this.selectedSock().price
  );

  private readonly cart = inject(CartService);

  addComboToBag(): void {
    const cw = this.selectedCw();
    this.cart.addItem({
      productSlug: this.product.slug,
      productName: this.product.name,
      colorwayName: cw.name,
      colorwayHex: cw.upperHex,
      size: this.selectedSize(),
      price: this.product.price,
      imageUrl: cw.imageUrl,
    });
    this.cart.addItem({
      productSlug: 'flat-chalk-laces',
      productName: this.selectedLace().name,
      colorwayName: 'One Size',
      colorwayHex: this.selectedLace().hex,
      size: 0,
      price: this.selectedLace().price,
      imageUrl: '',
    });
    this.cart.addItem({
      productSlug: 'ribbed-crew-socks',
      productName: this.selectedSock().name,
      colorwayName: 'One Size',
      colorwayHex: this.selectedSock().hex,
      size: 0,
      price: this.selectedSock().price,
      imageUrl: '',
    });
  }
}
