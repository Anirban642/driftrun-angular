import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { OFFCUT_01 } from '../../data/products.data';
import { ShoeColorway, ShoeHotspot } from '../../models/product.model';
import { CartService } from '../../core/services/cart.service';

interface CameraAngle {
  readonly id: string;
  readonly label: string;
  readonly degree: string;
  readonly imageUrl: string;
  readonly caption: string;
}

const CAMERA_ANGLES: readonly CameraAngle[] = [
  {
    id: 'profile',
    label: '01 / Side Profile',
    degree: '0°',
    imageUrl: '/assets/shoes/offcut-01-tomato.jpg',
    caption: 'True lateral silhouette highlighting the 8mm EVA drop and suede mudguard.',
  },
  {
    id: 'front-quarter',
    label: '02 / Front 3/4',
    degree: '45°',
    imageUrl: '/assets/shoes/offcut-01-hero.jpg',
    caption: 'Dynamic forefoot stance showcasing breathable open-cell mesh toe box.',
  },
  {
    id: 'top-down',
    label: '03 / Top & Laces',
    degree: '90°',
    imageUrl: '/assets/shoes/preview-top.png',
    caption: 'Overhead view of flat waxed cotton laces, padded tongue, and collar fit.',
  },
  {
    id: 'rear-heel',
    label: '04 / Heel & Outsole',
    degree: '135°',
    imageUrl: '/assets/shoes/preview-heel.png',
    caption: '3/4 rear angle exposing the suede heel counter and waffle-rib gum tread.',
  },
];

@Component({
  selector: 'app-preview',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="preview-page">
      <header class="preview-header">
        <div>
          <span class="eyebrow">{{ product.code }} / MULTI-ANGLE STUDIO TURNTABLE</span>
          <h1 class="preview-title">SHOE PREVIEW.</h1>
        </div>
        <p class="preview-sub">
          Drag horizontally across the studio stage to scrub camera angles, toggle exploded build
          layers, or inspect material callouts.
        </p>
      </header>

      <div class="preview-layout">
        <!-- Interactive Photo Turntable Stage -->
        <section
          class="stage"
          [class.stage--exploded]="exploded()"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp()"
          (pointercancel)="onPointerUp()"
          aria-label="Interactive 3D shoe photo turntable"
        >
          <div class="stage__hud-top">
            <span class="hud-pill">{{ activeAngle().label }} ({{ activeAngle().degree }})</span>
            <span class="hud-pill hud-pill--muted">↔ DRAG TO ROTATE</span>
          </div>

          <div
            class="stage__frame"
            [style.transform]="stageTiltTransform()"
            [style.filter]="colorFilter()"
          >
            @for (angle of angles; track angle.id; let i = $index) {
              <img
                [src]="angle.imageUrl"
                [alt]="product.name + ' ' + angle.label"
                class="stage__photo"
                [class.stage__photo--active]="angleIndex() === i"
                draggable="false"
              />
            }

            <!-- Interactive Hotspots (Profile angle) -->
            @if (angleIndex() === 0 && !exploded()) {
              @for (spot of product.hotspots; track spot.id; let i = $index) {
                <button
                  type="button"
                  class="hotspot"
                  [class.hotspot--active]="selectedHotspot().id === spot.id"
                  [style.left.%]="spot.xPercent"
                  [style.top.%]="spot.yPercent"
                  [attr.aria-label]="spot.label"
                  (click)="selectHotspot(spot, $event)"
                >
                  {{ i + 1 }}
                </button>
              }
            }
          </div>

          <!-- Exploded Construction Callout Overlay -->
          @if (exploded()) {
            <div class="explode-stack" aria-label="Exploded construction breakdown">
              <div class="explode-tag explode-tag--top">
                <strong>01 / UPPER</strong> — 1.8mm LWG Deadstock Suede &amp; Open-Cell Mesh
              </div>
              <div class="explode-tag explode-tag--mid">
                <strong>02 / MIDSOLE</strong> — Dual-Density Sculpted EVA (31mm Heel / 23mm Forefoot)
              </div>
              <div class="explode-tag explode-tag--bot">
                <strong>03 / OUTSOLE</strong> — Natural Gum Rubber Waffle-Rib Traction Tread
              </div>
            </div>
          }

          <!-- Camera Angle Switcher Bar -->
          <div class="angle-bar" role="tablist" aria-label="Camera angles">
            @for (angle of angles; track angle.id; let i = $index) {
              <button
                type="button"
                role="tab"
                class="angle-btn"
                [class.angle-btn--active]="angleIndex() === i"
                [attr.aria-selected]="angleIndex() === i"
                (click)="setAngle(i)"
              >
                {{ angle.label }}
              </button>
            }
          </div>
        </section>

        <!-- Right Inspector Rail -->
        <aside class="inspector" aria-label="Shoe inspector controls">
          <div class="panel">
            <span class="panel__label">CAMERA NOTE</span>
            <p class="panel__copy">{{ activeAngle().caption }}</p>
          </div>

          <div class="panel">
            <span class="panel__label">COLORWAY PREVIEW</span>
            <div class="cw-row">
              @for (cw of product.colorways; track cw.id) {
                <button
                  type="button"
                  class="cw-btn"
                  [class.cw-btn--active]="selectedColorway().id === cw.id"
                  (click)="selectedColorway.set(cw)"
                >
                  <span class="cw-dot" [style.background-color]="cw.upperHex"></span>
                  {{ cw.name }}
                </button>
              }
            </div>
          </div>

          <div class="panel">
            <div class="panel__row">
              <span class="panel__label">CONSTRUCTION VIEW</span>
              <button
                type="button"
                class="toggle-btn"
                [class.toggle-btn--active]="exploded()"
                (click)="exploded.set(!exploded())"
              >
                {{ exploded() ? 'Collapse Layers' : 'Explode Layers' }}
              </button>
            </div>
            <p class="panel__copy">
              Inspect the three-layer anatomy: deadstock suede upper, dual-density EVA core, and gum
              outsole.
            </p>
          </div>

          <div class="panel">
            <span class="panel__label">MATERIAL HOTSPOTS</span>
            <div class="spot-tabs">
              @for (spot of product.hotspots; track spot.id; let i = $index) {
                <button
                  type="button"
                  class="spot-tab"
                  [class.spot-tab--active]="selectedHotspot().id === spot.id"
                  (click)="selectHotspot(spot)"
                >
                  0{{ i + 1 }} {{ spot.label }}
                </button>
              }
            </div>
            <p class="panel__copy panel__copy--highlight">{{ selectedHotspot().detail }}</p>
          </div>

          <div class="cta-box">
            <div>
              <div class="cta-box__name">{{ product.name }} — {{ selectedColorway().name }}</div>
              <div class="cta-box__meta">
                {{ product.weightGrams }}g · {{ product.dropMm }}mm drop · ₹{{ product.price.toLocaleString("en-IN") }}
              </div>
            </div>
            <div class="cta-box__btns">
              <button type="button" class="btn btn--tomato" (click)="addToBag()">
                Add US 10
              </button>
              <a
                [routerLink]="['/product', product.slug]"
                [queryParams]="{ color: selectedColorway().id }"
                class="btn btn--ink"
              >
                Full Details
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `,
  styles: `
    .preview-page {
      min-height: calc(100vh - var(--nav-height));
      padding: var(--space-6) var(--gutter-desktop) var(--space-8);
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .preview-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: var(--space-4);
      padding-bottom: var(--space-5);
      border-bottom: 1.5px solid var(--color-ink);
      margin-bottom: var(--space-5);
    }

    .eyebrow {
      display: block;
      font-family: var(--font-display);
      font-size: 0.74rem;
      font-weight: 800;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--color-tomato-deep);
      margin-bottom: 6px;
    }

    .preview-title {
      font-family: var(--font-display);
      font-size: clamp(2.4rem, 5vw, 4.2rem);
      font-weight: 900;
      line-height: 0.95;
      letter-spacing: -0.04em;
      margin: 0;
    }

    .preview-sub {
      max-width: 42ch;
      font-size: 0.95rem;
      line-height: 1.55;
      color: var(--color-ink-muted);
      margin: 0;
    }

    .preview-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.85fr);
      gap: var(--space-5);
      align-items: start;
    }

    .stage {
      position: relative;
      background: #F4EFE6;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: var(--space-4);
      min-height: 540px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      cursor: grab;
      user-select: none;
      touch-action: pan-y;
      overflow: hidden;
    }

    .stage:active {
      cursor: grabbing;
    }

    .stage__hud-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      z-index: 4;
    }

    .hud-pill {
      padding: 6px 12px;
      background: var(--color-ink);
      color: var(--color-cream);
      border-radius: var(--radius-sm);
      font-family: var(--font-display);
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .hud-pill--muted {
      background: #FAF6EE;
      color: var(--color-ink);
      border: 1px solid var(--color-ink);
    }

    .stage__frame {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      margin: auto 0;
      transition: transform 180ms ease-out, filter 280ms ease;
    }

    .stage__photo {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      mix-blend-mode: multiply;
      opacity: 0;
      transform: scale(0.97);
      transition: opacity 260ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }

    .stage__photo--active {
      opacity: 1;
      transform: scale(1);
    }

    .stage--exploded .stage__photo--active {
      opacity: 0.32;
      transform: scale(0.94);
    }

    .hotspot {
      position: absolute;
      transform: translate(-50%, -50%);
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--color-tomato);
      color: #fff;
      border: 2px solid var(--color-ink);
      font-family: var(--font-display);
      font-size: 0.76rem;
      font-weight: 900;
      cursor: pointer;
      z-index: 5;
      transition: transform 160ms ease, background-color 160ms ease;
    }

    .hotspot--active,
    .hotspot:hover {
      background: var(--color-ink);
      transform: translate(-50%, -50%) scale(1.15);
    }

    .explode-stack {
      position: absolute;
      inset: 72px 24px 84px;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      z-index: 6;
      pointer-events: none;
    }

    .explode-tag {
      padding: 12px 16px;
      background: #FAF6EE;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 0.86rem;
      box-shadow: 4px 4px 0 var(--color-ink);
      max-width: 440px;
    }

    .explode-tag--mid {
      align-self: center;
    }

    .explode-tag--bot {
      align-self: flex-end;
    }

    .angle-bar {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      z-index: 4;
    }

    .angle-btn {
      padding: 10px 8px;
      background: #FAF6EE;
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-family: var(--font-display);
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      cursor: pointer;
      transition: all 150ms ease;
    }

    .angle-btn--active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    /* Right Inspector Rail */
    .inspector {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .panel {
      padding: 16px 18px;
      background: #FAF6EE;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
    }

    .panel__row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .panel__label {
      display: block;
      font-family: var(--font-display);
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--color-ink-muted);
      margin-bottom: 8px;
    }

    .panel__row .panel__label {
      margin-bottom: 0;
    }

    .panel__copy {
      font-size: 0.9rem;
      line-height: 1.5;
      margin: 0;
    }

    .panel__copy--highlight {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid rgba(28, 27, 26, 0.16);
      font-weight: 500;
    }

    .cw-row,
    .spot-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .cw-btn,
    .spot-tab,
    .toggle-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 11px;
      background: var(--color-cream);
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-family: var(--font-display);
      font-size: 0.74rem;
      font-weight: 800;
      cursor: pointer;
    }

    .cw-btn--active,
    .spot-tab--active,
    .toggle-btn--active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .cw-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 1px solid currentColor;
    }

    .cta-box {
      padding: 18px;
      background: var(--color-ink);
      color: var(--color-cream);
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .cta-box__name {
      font-family: var(--font-display);
      font-size: 1.05rem;
      font-weight: 800;
    }

    .cta-box__meta {
      font-size: 0.84rem;
      opacity: 0.82;
      margin-top: 2px;
    }

    .cta-box__btns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      font-family: var(--font-display);
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
    }

    .btn--tomato {
      background: var(--color-tomato);
      color: #fff;
      border: 1.5px solid var(--color-tomato);
    }

    .btn--ink {
      background: var(--color-cream);
      color: var(--color-ink);
      border: 1.5px solid var(--color-cream);
    }

    @media (max-width: 960px) {
      .preview-page {
        padding: var(--space-5) var(--gutter-mobile) var(--space-7);
      }

      .preview-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .preview-layout {
        grid-template-columns: 1fr;
      }

      .stage {
        min-height: 400px;
      }

      .angle-bar {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
})
export class PreviewComponent {
  private readonly cart = inject(CartService);

  readonly product = OFFCUT_01;
  readonly angles = CAMERA_ANGLES;
  readonly angleIndex = signal(0);
  readonly selectedColorway = signal<ShoeColorway>(OFFCUT_01.colorways[0]);
  readonly selectedHotspot = signal<ShoeHotspot>(OFFCUT_01.hotspots[0]);
  readonly exploded = signal(false);
  readonly dragDeltaX = signal(0);

  private dragStartX: number | null = null;

  readonly activeAngle = computed(() => this.angles[this.angleIndex()] ?? this.angles[0]);

  readonly stageTiltTransform = computed(() => {
    const tilt = Math.max(-8, Math.min(8, this.dragDeltaX() * 0.08));
    return `rotate(${tilt}deg)`;
  });

  readonly colorFilter = computed(() => {
    const id = this.selectedColorway().id;
    if (id === 'cobalt') return 'hue-rotate(212deg) saturate(1.15)';
    if (id === 'moss') return 'hue-rotate(78deg) saturate(0.75) brightness(0.95)';
    return 'none';
  });

  setAngle(index: number): void {
    this.angleIndex.set(index);
    if (index !== 0) {
      this.exploded.set(false);
    }
  }

  selectHotspot(spot: ShoeHotspot, event?: Event): void {
    event?.stopPropagation();
    this.selectedHotspot.set(spot);
  }

  onPointerDown(event: PointerEvent): void {
    if ((event.target as HTMLElement).closest('button')) return;
    this.dragStartX = event.clientX;
  }

  onPointerMove(event: PointerEvent): void {
    if (this.dragStartX === null) return;
    const dx = event.clientX - this.dragStartX;
    this.dragDeltaX.set(dx);

    if (Math.abs(dx) >= 65) {
      const step = dx > 0 ? 1 : -1;
      const next = (this.angleIndex() + step + this.angles.length) % this.angles.length;
      this.angleIndex.set(next);
      this.dragStartX = event.clientX;
      this.dragDeltaX.set(0);
    }
  }

  onPointerUp(): void {
    this.dragStartX = null;
    this.dragDeltaX.set(0);
  }

  addToBag(): void {
    const cw = this.selectedColorway(); this.cart.addItem({ productSlug: this.product.slug, productName: this.product.name, colorwayName: cw.name, colorwayHex: cw.upperHex, size: 10, price: this.product.price, imageUrl: cw.imageUrl }); this.cart.openDrawer();
  }
}
