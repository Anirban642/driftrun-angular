import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';
import { OFFCUT_01 } from '../../data/products.data';
import { SITE_BRAND } from '../../data/site.data';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { ShoeArtworkComponent } from '../../shared/components/shoe-artwork/shoe-artwork.component';
import { StickerComponent } from '../../shared/components/sticker/sticker.component';
import { MagnetDirective } from '../../shared/directives/magnet.directive';
import { ParallaxDirective } from '../../shared/directives/parallax.directive';
import { SplitTextDirective } from '../../shared/directives/split-text.directive';
import { TiltDirective } from '../../shared/directives/tilt.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    ButtonComponent,
    StickerComponent,
    ShoeArtworkComponent,
    SplitTextDirective,
    TiltDirective,
    ParallaxDirective,
    MagnetDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero" [class.motion-on]="motion.motionEnabled()" aria-labelledby="hero-heading">
      <div class="hero__inner">
        <header class="hero__meta">
          <span class="hero__meta-item">{{ brand.heroMetaLeft }}</span>
          <span class="hero__meta-item">{{ brand.heroMetaRight }}</span>
        </header>

        <div class="hero__stage">
          <h1 id="hero-heading" class="hero__headline-top display-type">
            <span appSplitText [revealDelayMs]="40">GOOD</span>
            <span appSplitText [revealDelayMs]="130">SHOES.</span>
          </h1>

          <div class="hero__panel-wrap">
            <div class="hero__panel">
              <div class="hero__shoe">
                <div class="hero__shoe-motion" appTilt [maxTiltDeg]="7" [floatAmpPx]="5">
                  <app-shoe-artwork
                    [imageUrl]="primaryColorway.imageUrl"
                    [upperHex]="primaryColorway.upperHex"
                    [accentHex]="primaryColorway.accentHex"
                    [soleHex]="primaryColorway.soleHex"
                  />
                </div>
              </div>
            </div>

            <div class="hero__sticker-wrap" appParallax [depth]="14" [wobbleDeg]="2.2">
              <app-sticker [text]="product.stickerText" />
            </div>
          </div>

          <p class="hero__headline-bottom display-type" aria-hidden="true" appSplitText [revealDelayMs]="220">
            <span class="hero__word">LOOSE</span>&nbsp;<span class="hero__word">PLANS.</span>
          </p>
        </div>

        <div class="hero__footer">
          <hr class="hero__divider" />
          <div class="hero__product-row">
            <div class="hero__product-info">
              <h2 class="hero__product-title">{{ product.name }} &mdash; {{ primaryColorway.name }}</h2>
              <p class="hero__product-sub">{{ primaryColorway.tagline }}</p>
            </div>

            <div class="hero__product-cta">
              <span class="hero__price display-type">₹{{ product.price.toLocaleString("en-IN") }}</span>
              <app-button appMagnet size="sm" [routerLink]="['/product', product.slug]">
                Meet {{ product.name }}
              </app-button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .hero { width: 100%; background: var(--color-tomato); color: var(--color-ink); overflow: hidden; }
    .hero__inner { width: 100%; padding: var(--space-4) var(--gutter-mobile) var(--space-6); display: flex; flex-direction: column; }
    @media (min-width: 810px) { .hero__inner { padding: var(--space-4) var(--gutter-tablet) var(--space-8); } }
    @media (min-width: 1440px) { .hero__inner { padding: var(--space-4) var(--gutter-desktop) var(--space-8); } }

    .hero__meta {
      display: flex; flex-direction: column; gap: 2px; font-size: 9px; font-weight: 700;
      letter-spacing: 0.04em; text-transform: uppercase; line-height: 1.35; margin-bottom: var(--space-4);
    }
    @media (min-width: 1440px) {
      .hero__meta { flex-direction: row; justify-content: space-between; align-items: center; font-size: 10px; margin-bottom: var(--space-8); }
    }

    .hero__stage { position: relative; display: flex; flex-direction: column; gap: var(--space-4); }
    .hero__headline-top, .hero__headline-bottom { color: var(--color-ink); line-height: 0.92; letter-spacing: -0.025em; }
    .hero__headline-top { display: flex; flex-direction: column; font-size: clamp(44px, 11vw, 76px); z-index: 2; }
    .hero__headline-bottom { font-size: clamp(42px, 10.5vw, 68px); z-index: 3; }
    @media (max-width: 809px) { .hero__headline-bottom { display: flex; flex-direction: column; } }

    .hero__panel-wrap { position: relative; width: 100%; }
    .hero__panel {
      position: relative; width: 100%; aspect-ratio: 1.42 / 1; background: var(--color-tomato-deep);
      border-radius: var(--radius-none); display: flex; align-items: center; justify-content: center;
    }

    .hero__shoe { width: 106%; max-width: none; transform: translateX(-2%); }
    .hero__shoe-motion { will-change: transform; }

    .motion-on .hero__shoe-motion {
      animation: shoeDropIn var(--dur-slow) var(--ease-out-expo) 120ms both;
    }

    .hero__sticker-wrap {
      position: absolute; top: 10px; right: 10px; z-index: var(--z-sticker); will-change: transform;
    }

    .motion-on .hero__sticker-wrap {
      animation: stickerPop 560ms var(--ease-spring) 340ms both;
    }

    @keyframes shoeDropIn {
      from { opacity: 0; transform: translate3d(28px, -24px, 0) scale(0.95); }
      to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
    }

    @keyframes stickerPop {
      from { opacity: 0; transform: scale(0.4) rotate(-18deg); }
      to { opacity: 1; transform: scale(1) rotate(0deg); }
    }

    @media (min-width: 1440px) {
      .hero__stage {
        display: grid; grid-template-columns: 1fr 1.28fr; grid-template-rows: auto auto;
        align-items: start; column-gap: var(--space-6); row-gap: 0; padding-top: var(--space-4);
      }
      .hero__headline-top { grid-column: 1; grid-row: 1; font-size: clamp(82px, 6.2vw, 96px); padding-top: var(--space-8); align-self: center; }
      .hero__panel-wrap { grid-column: 2; grid-row: 1 / 3; justify-self: end; width: 100%; max-width: 780px; }
      .hero__panel { aspect-ratio: 1.46 / 1; }
      .hero__shoe { width: 112%; transform: translate(-5%, -2%); }
      .hero__sticker-wrap { top: 18px; right: -10px; }
      .hero__headline-bottom { grid-column: 1 / 3; grid-row: 2; font-size: clamp(82px, 6.2vw, 96px); margin-top: -34px; pointer-events: none; }
    }

    .hero__footer { margin-top: var(--space-6); }
    @media (min-width: 1440px) { .hero__footer { margin-top: var(--space-8); } }
    .hero__divider { border: 0; border-top: 1px solid rgba(28, 27, 26, 0.35); margin-bottom: var(--space-4); }
    .hero__product-row { display: flex; flex-direction: column; gap: var(--space-3); }
    @media (min-width: 1440px) { .hero__product-row { flex-direction: row; align-items: center; justify-content: space-between; } }
    .hero__product-title { font-size: 13px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.25; }
    .hero__product-sub { font-size: 11px; font-weight: 500; opacity: 0.85; margin-top: 2px; }
    .hero__product-cta { display: flex; align-items: center; gap: var(--space-3); }
    .hero__price { font-size: 13px; letter-spacing: -0.01em; }
  `,
})
export class HomeComponent {
  readonly motion = inject(MotionService);
  readonly brand = SITE_BRAND;
  readonly product = OFFCUT_01;
  readonly primaryColorway = OFFCUT_01.colorways[0];
}
