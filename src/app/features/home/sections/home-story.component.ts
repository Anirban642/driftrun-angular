import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MotionService } from '../../../core/services/motion.service';
import { ThemeTintService } from '../../../core/services/theme-tint.service';
import { OFFCUT_01 } from '../../../data/products.data';
import type { ShoeColorway } from '../../../models/product.model';
import { ShoeAngleViewerComponent } from '../../../shared/components/shoe-angle-viewer/shoe-angle-viewer.component';

const STORY_STEPS = [
  { num: '01', title: 'STUDIO OFFCUTS', copy: 'Deadstock canvas and suede panels sorted on the cutting table.' },
  { num: '02', title: 'STITCH & TAPE', copy: 'Exposed zigzag seams and raw-edge tongue binding.' },
  { num: '03', title: 'CHALK FOXING', copy: 'Hand-wrapped vulcanized rubber tape around a wide toe box.' },
  { num: '04', title: 'OUTSOLE GRIP', copy: 'Herringbone tread built for pavement, studios, and late trains.' },
];

@Component({
  selector: 'app-home-story',
  standalone: true,
  imports: [ShoeAngleViewerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="story" #storyRoot aria-labelledby="story-heading" data-reveal="fade-left">
      <div class="story__head">
        <span class="story__kicker display-type">WORKSHOP PROCESS</span>
        <h2 id="story-heading" class="story__title display-type">FROM OFFCUT TO OUTSOLE</h2>
      </div>

      <div class="story__grid">
        @for (step of steps; track step.num) {
          <article class="story-card" data-reveal-item>
            <span class="story-card__num display-type">{{ step.num }}</span>
            <h3 class="story-card__title display-type">{{ step.title }}</h3>
            <p class="story-card__copy">{{ step.copy }}</p>
          </article>
        }
      </div>
    </section>

    <section
      class="takeover"
      #takeoverRoot
      data-reveal="fade-right"
      [style.background-color]="activeColorway().bgHex"
      aria-labelledby="takeover-heading"
    >
      <div class="takeover__inner">
        <div class="takeover__left">
          <span class="takeover__kicker display-type">COLORWAY TAKEOVER</span>
          <h2 id="takeover-heading" class="takeover__title display-type">
            {{ activeColorway().name.toUpperCase() }}
          </h2>
          <p class="takeover__sub">{{ activeColorway().tagline }}</p>

          <div class="takeover__swatches" role="radiogroup" aria-label="Select colorway tint">
            @for (cw of product.colorways; track cw.id) {
              <button
                type="button"
                class="swatch-btn display-type"
                [class.is-active]="activeColorway().id === cw.id"
                [disabled]="morphColorway() !== null"
                (click)="pickColorway(cw.id, $event)"
              >
                <span class="swatch-dot" [style.background-color]="cw.upperHex"></span>
                {{ cw.name }}
              </button>
            }
          </div>
        </div>

        <div class="takeover__art" data-cursor="VIEW">
          <app-shoe-angle-viewer
            [imageUrl]="activeColorway().imageUrl"
            [angleImages]="activeColorway().angleImages ?? []"
            [alt]="activeColorway().name"
            [upperHex]="activeColorway().upperHex"
            [accentHex]="activeColorway().accentHex"
            [soleHex]="activeColorway().soleHex"
          />
        </div>
      </div>

      @if (morphColorway(); as morph) {
        <div
          class="takeover__wipe"
          aria-hidden="true"
          inert
          [style.background-color]="morph.bgHex"
          [style.--workshop-accent]="morph.bgHex"
          [style.--colorway-wipe-x]="wipeOriginX() + 'px'"
          [style.--colorway-wipe-y]="wipeOriginY() + 'px'"
          [style.--colorway-wipe-radius]="wipeRadius() + 'px'"
          (animationend)="finishColorwayMorph($event)"
        >
          <div class="takeover__inner">
            <div class="takeover__left">
              <span class="takeover__kicker display-type">COLORWAY TAKEOVER</span>
              <h2 class="takeover__title display-type">{{ morph.name.toUpperCase() }}</h2>
              <p class="takeover__sub">{{ morph.tagline }}</p>
              <div class="takeover__swatches">
                @for (cw of product.colorways; track cw.id) {
                  <span
                    class="swatch-btn display-type"
                    [class.is-active]="morph.id === cw.id"
                  >
                    <span class="swatch-dot" [style.background-color]="cw.upperHex"></span>
                    {{ cw.name }}
                  </span>
                }
              </div>
            </div>

            <div class="takeover__art">
              <app-shoe-angle-viewer
                [imageUrl]="morph.imageUrl"
                [angleImages]="morph.angleImages ?? []"
                [alt]="morph.name"
                [upperHex]="morph.upperHex"
                [accentHex]="morph.accentHex"
                [soleHex]="morph.soleHex"
              />
            </div>
          </div>
        </div>
      }
    </section>
  `,
  styles: `
    .story {
      padding: clamp(40px, 6vw, 80px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
    }

    .story__head {
      margin-bottom: 28px;
    }

    .story__kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .story__title {
      margin: 6px 0 0;
      font-size: clamp(28px, 4.5vw, 52px);
      line-height: 0.96;
    }

    .story__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }

    .story-card {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 20px;
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .story-card__num {
      font-size: 12px;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .story-card__title {
      margin: 0;
      font-size: 20px;
    }

    .story-card__copy {
      margin: 0;
      font-size: 13px;
      line-height: 1.5;
    }

    .takeover {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      padding: clamp(44px, 7vw, 96px) clamp(16px, 4vw, 64px);
      border-bottom: 1.5px solid var(--color-ink);
    }

    .takeover__inner {
      position: relative;
      z-index: 0;
      display: grid;
      grid-template-columns: 1fr;
      gap: 28px;
      align-items: center;
    }

    .takeover__wipe {
      position: absolute;
      z-index: 1;
      inset: 0;
      display: grid;
      align-items: center;
      padding: clamp(44px, 7vw, 96px) clamp(16px, 4vw, 64px);
      clip-path: circle(0 at var(--colorway-wipe-x) var(--colorway-wipe-y));
      animation: colorwayWipeReveal 680ms cubic-bezier(0.22, 1, 0.36, 1) both;
      pointer-events: none;
    }

    .takeover__wipe .takeover__inner {
      width: 100%;
    }

    .takeover__inner {
      min-width: 0;
    }

    @media (min-width: 860px) {
      .takeover__inner {
        grid-template-columns: 1fr 1.1fr;
      }
    }

    .takeover__kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, currentColor);
    }

    .takeover__title {
      margin: 8px 0;
      font-size: clamp(32px, 5vw, 60px);
      line-height: 0.95;
    }

    .takeover__sub {
      margin: 0 0 20px;
      font-size: 14px;
      max-width: 40ch;
    }

    .takeover__swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .swatch-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      color: var(--color-ink);
      font-size: 12px;
      cursor: pointer;
    }

    .swatch-btn:disabled {
      cursor: wait;
    }

    .swatch-btn.is-active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .swatch-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1px solid var(--color-ink);
    }

    @keyframes colorwayWipeReveal {
      to {
        clip-path: circle(
          var(--colorway-wipe-radius)
          at var(--colorway-wipe-x) var(--colorway-wipe-y)
        );
      }
    }
  `,
})
export class HomeStoryComponent {
  readonly steps = STORY_STEPS;
  readonly product = OFFCUT_01;
  readonly tint = inject(ThemeTintService);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly storyRoot = viewChild<ElementRef<HTMLElement>>('storyRoot');
  private readonly takeoverRoot = viewChild<ElementRef<HTMLElement>>('takeoverRoot');
  private morphFallbackTimer: ReturnType<typeof setTimeout> | null = null;

  readonly activeColorway = signal(OFFCUT_01.colorways[0]);
  readonly morphColorway = signal<ShoeColorway | null>(null);
  readonly wipeOriginX = signal(0);
  readonly wipeOriginY = signal(0);
  readonly wipeRadius = signal(0);

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.morphFallbackTimer) clearTimeout(this.morphFallbackTimer);
    });

    afterNextRender(() => {
      const root = this.storyRoot()?.nativeElement;
      if (!root || !this.motion.motionEnabled()) return;

      let destroyed = false;
      this.destroyRef.onDestroy(() => {
        destroyed = true;
      });

      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
        ([gsapModule, scrollTriggerModule]) => {
          if (destroyed) return;
          const gsap = gsapModule.default;
          const { ScrollTrigger } = scrollTriggerModule;
          gsap.registerPlugin(ScrollTrigger);
          const ctx = gsap.context(() => {
            gsap.from('.story-card', {
              y: 28,
              opacity: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: root,
                start: 'top 80%',
                once: true,
              },
            });
          }, root);

          this.destroyRef.onDestroy(() => ctx.revert());
        }
      );
    });
  }

  pickColorway(id: string, event?: MouseEvent): void {
    const match = this.product.colorways.find((c) => c.id === id);
    if (!match || match.id === this.activeColorway().id || this.morphColorway()) return;

    if (!this.motion.motionEnabled() || typeof document === 'undefined') {
      this.activateColorway(match);
      return;
    }

    const swatch = event?.currentTarget;
    const bounds = this.takeoverRoot()?.nativeElement.getBoundingClientRect();
    const swatchBounds = swatch instanceof HTMLElement ? swatch.getBoundingClientRect() : null;
    if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
      this.activateColorway(match);
      return;
    }

    const pointX = event && event.detail > 0
      ? event.clientX
      : (swatchBounds ? swatchBounds.left + swatchBounds.width / 2 : bounds.left + bounds.width / 2);
    const pointY = event && event.detail > 0
      ? event.clientY
      : (swatchBounds ? swatchBounds.top + swatchBounds.height / 2 : bounds.top + bounds.height / 2);
    const x = Math.max(0, Math.min(bounds.width, pointX - bounds.left));
    const y = Math.max(0, Math.min(bounds.height, pointY - bounds.top));
    const radius = Math.ceil(Math.max(
      Math.hypot(x, y),
      Math.hypot(bounds.width - x, y),
      Math.hypot(x, bounds.height - y),
      Math.hypot(bounds.width - x, bounds.height - y),
    ));

    this.wipeOriginX.set(x);
    this.wipeOriginY.set(y);
    this.wipeRadius.set(radius);
    this.morphColorway.set(match);
    this.morphFallbackTimer = setTimeout(() => this.completeColorwayMorph(), 900);
  }

  finishColorwayMorph(event: AnimationEvent): void {
    if (event.target !== event.currentTarget) return;
    this.completeColorwayMorph();
  }

  private completeColorwayMorph(): void {
    const colorway = this.morphColorway();
    if (!colorway) return;
    if (this.morphFallbackTimer) clearTimeout(this.morphFallbackTimer);
    this.morphFallbackTimer = null;
    this.activateColorway(colorway);
    this.morphColorway.set(null);
  }

  private activateColorway(colorway: ShoeColorway): void {
    this.activeColorway.set(colorway);
    if (colorway.id === 'tomato' || colorway.id === 'cobalt' || colorway.id === 'moss') {
      this.tint.setTint(colorway.id);
    }
  }
}
