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
import { RouterLink } from '@angular/router';
import { MotionService } from '../../../core/services/motion.service';
import { ShoeAngleViewerComponent } from '../../../shared/components/shoe-angle-viewer/shoe-angle-viewer.component';
import { MagnetDirective } from '../../../shared/directives/magnet.directive';

@Component({
  selector: 'app-home-hero',
  standalone: true,
  imports: [RouterLink, ShoeAngleViewerComponent, MagnetDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="hero"
      #heroRoot
      data-reveal-exit
      (pointermove)="onPointerMove($event)"
      (pointerleave)="resetParallax()"
    >
      <div class="hero__top" data-reveal-item>
        <span class="hero__kicker display-type">THE EVERYDAY ROTATION</span>
        <span class="hero__index display-type">STYLE 01 / 08</span>
      </div>

      <div class="hero__copy" data-reveal-item>
        <h1 class="hero__wordmark display-type">DRIFTRUN</h1>
        <div class="hero__type display-type" aria-hidden="true">
          <span>DAILY</span>
          <span>FORM</span>
        </div>
        <p class="hero__sub">
          Good shoes for loose plans. Find your pair in the everyday rotation.
        </p>
        <div class="hero__actions">
          <a href="#shoes" class="hero__cta display-type" appMagnet>
            SHOP ALL STYLES
          </a>
          <a routerLink="/drop" class="hero__secondary display-type">
            EXPLORE THE DROP
          </a>
        </div>
      </div>

      <div class="hero__stage" data-reveal-item>
        <div
          class="hero__shoe"
          [style.transform]="'translate3d(' + px() + 'px, calc(' + py() + 'px + var(--hero-scroll-shift, 0px)), 0) rotate(-4deg)'"
        >
          <div class="hero__float">
            <app-shoe-angle-viewer
              [imageUrl]="heroImageUrl"
              alt="DRIFTRUN hero sneaker"
            />
          </div>
        </div>
      </div>
    </section>

    <div class="vel-marquee" aria-hidden="true">
      <div class="vel-marquee__track display-type">
        <span>OFFCUT 01 · EDITION 01 · ₹1,799 · DRIFT50 ABOVE ₹2,500 · ALL-INDIA DISPATCH · </span>
        <span>OFFCUT 01 · EDITION 01 · ₹1,799 · DRIFT50 ABOVE ₹2,500 · ALL-INDIA DISPATCH · </span>
      </div>
    </div>
  `,
  styles: `
    .hero {
      min-height: calc(100vh - var(--nav-height));
      min-height: calc(100svh - var(--nav-height));
      padding: clamp(20px, 4vw, 48px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
      display: grid;
      grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
      grid-template-rows: auto minmax(0, 1fr);
      align-items: center;
      gap: clamp(16px, 2.4vw, 32px) clamp(24px, 5vw, 72px);
      overflow: hidden;
    }

    .hero__top {
      grid-column: 1 / -1;
      grid-row: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      letter-spacing: 0.08em;
    }

    .hero__index {
      padding: 4px 10px;
      border: 1px solid rgba(23, 23, 22, 0.55);
      color: var(--color-ink-muted);
      font-size: 10px;
    }

    .hero__wordmark {
      margin: 0;
      font-size: clamp(44px, 8.3vw, 120px);
      line-height: 0.86;
      letter-spacing: -0.04em;
      color: var(--color-ink);
      text-align: left;
      white-space: nowrap;
    }

    .hero__copy {
      grid-column: 1;
      grid-row: 2;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: clamp(14px, 2vw, 24px);
      min-width: 0;
    }

    .hero__stage {
      grid-column: 2;
      grid-row: 2;
      position: relative;
      display: flex;
      width: 100%;
      max-width: 660px;
      max-height: min(100%, 66svh);
      aspect-ratio: 1 / 1;
      justify-content: center;
      align-items: center;
      justify-self: center;
      padding: clamp(10px, 2.4vw, 30px);
      background: #F4EDE1;
    }

    .hero__type {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      color: var(--color-ink-muted);
      font-size: clamp(48px, 7vw, 92px);
      line-height: 0.72;
      letter-spacing: -0.08em;
      user-select: none;
      opacity: 0.76;
    }

    .hero__shoe {
      position: relative;
      width: 100%;
      transition: transform 240ms var(--ease-out-expo);
      will-change: transform;
    }

    .hero__float {
      padding: clamp(6px, 1vw, 14px);
      background: var(--color-cream);
      animation: heroFloat 4.8s ease-in-out infinite;
      will-change: transform;
    }

    .hero__float app-shoe-angle-viewer {
      transform: scale(1.04);
    }

    @keyframes heroFloat {
      0%,
      100% {
        transform: translate3d(0, 0, 0) rotate(0);
      }

      50% {
        transform: translate3d(0, -10px, 0) rotate(1deg);
      }
    }

    .hero__sub {
      margin: 0;
      max-width: 38ch;
      font-size: 14px;
      line-height: 1.45;
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .hero__cta,
    .hero__secondary {
      padding: 13px 20px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 12px;
      letter-spacing: 0.06em;
      text-decoration: none;
    }

    .hero__cta {
      background: var(--color-ink);
      color: var(--color-cream);
      box-shadow: 4px 4px 0 var(--workshop-accent, var(--color-tomato));
    }

    .hero__secondary {
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .vel-marquee {
      overflow: hidden;
      background: var(--color-ink);
      color: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
      padding: 10px 0;
      white-space: nowrap;
    }

    .vel-marquee__track {
      display: inline-flex;
      font-size: 13px;
      letter-spacing: 0.08em;
      will-change: transform;
    }

    @media (max-width: 760px) {
      .hero {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto auto minmax(240px, 1fr);
        gap: 16px;
        padding-block: 20px;
      }

      .hero__top {
        grid-column: 1;
        grid-row: 1;
      }

      .hero__copy {
        grid-column: 1;
        grid-row: 2;
        gap: 12px;
      }

      .hero__wordmark {
        font-size: clamp(42px, 10.5vw, 76px);
      }

      .hero__type {
        flex-direction: row;
        gap: 12px;
        font-size: clamp(28px, 8vw, 54px);
        line-height: 0.9;
      }

      .hero__stage {
        grid-column: 1;
        grid-row: 3;
        width: min(100%, 440px);
        max-height: none;
        padding: 14px;
        aspect-ratio: 1.2 / 1;
        align-self: center;
      }

      .hero__sub {
        font-size: 13px;
      }

      .hero__actions {
        gap: 8px;
      }

      .hero__cta,
      .hero__secondary {
        padding: 11px 13px;
        font-size: 10px;
      }

      .hero__float {
        animation-duration: 5.6s;
      }
    }

    @media (min-width: 761px) and (max-height: 820px) {
      .hero {
        padding-block: 24px;
      }

      .hero__wordmark {
        font-size: clamp(44px, 7.5vw, 100px);
      }

      .hero__shoe {
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .hero__float {
        animation: none;
      }

      .hero__shoe {
        transform: none !important;
      }
    }

    .vel-marquee__track {
      width: max-content;
      animation: tickerScroll 14s linear infinite;
    }

    @keyframes tickerScroll {
      to { transform: translateX(-50%); }
    }

    @media (prefers-reduced-motion: reduce) {
      .vel-marquee__track {
        animation: none;
      }
    }
  `,
})
export class HomeHeroComponent {
  readonly heroImageUrl = '/assets/shoes/preview-top.webp';
  readonly px = signal(0);
  readonly py = signal(0);

  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly heroRoot = viewChild<ElementRef<HTMLElement>>('heroRoot');
  private scrollFrameId: number | null = null;

  constructor() {
    afterNextRender(() => {
      this.connectScrollParallax();
    });
  }

  onPointerMove(e: PointerEvent): void {
    if (!this.motion.motionEnabled() || e.pointerType === 'touch') return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    this.px.set(Math.round(nx * 24));
    this.py.set(Math.round(ny * 16));
  }

  resetParallax(): void {
    this.px.set(0);
    this.py.set(0);
  }

  private connectScrollParallax(): void {
    const root = this.heroRoot()?.nativeElement;
    if (!root || typeof window === 'undefined') return;

    const update = (): void => {
      if (this.scrollFrameId !== null) return;
      this.scrollFrameId = requestAnimationFrame(() => {
        this.scrollFrameId = null;
        if (!this.motion.motionEnabled()) {
          root.style.setProperty('--hero-scroll-shift', '0px');
          return;
        }

        const rect = root.getBoundingClientRect();
        const range = window.innerHeight + rect.height;
        if (range <= 0) return;
        const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / range));
        const shift = ((progress - 0.5) * 28).toFixed(1);
        root.style.setProperty('--hero-scroll-shift', `${shift}px`);
      });
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      if (this.scrollFrameId !== null) cancelAnimationFrame(this.scrollFrameId);
      root.style.removeProperty('--hero-scroll-shift');
    });
  }
}
