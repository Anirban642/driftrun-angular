import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { TransitionService } from '../../../core/services/transition.service';

@Component({
  selector: 'app-route-curtain',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="curtain"
      [class.is-active]="isVisible()"
      [attr.aria-hidden]="!isVisible()"
      [attr.aria-busy]="isVisible()"
    >
      <div class="curtain__content" aria-hidden="true">
        <span class="curtain__mark display-type">
          @for (letter of labelLetters(); track $index; let i = $index) {
            <span class="curtain__letter" [style.--letter-index]="i">{{ letter }}</span>
          }
        </span>
        <img class="curtain__shoe" src="/assets/shoes/driftrun-loader.png" alt="" />
      </div>
    </div>
    <span class="sr-only" role="status" aria-live="polite">{{ announcement() }}</span>
  `,
  styles: `
    .curtain {
      position: fixed;
      inset: 0;
      z-index: var(--z-curtain);
      display: grid;
      place-items: center;
      overflow: hidden;
      background: var(--curtain-background, var(--color-cream));
      color: var(--curtain-foreground, var(--color-ink));
      transform: translateY(102%);
      transition: transform 480ms var(--ease-out-expo);
      pointer-events: none;
      will-change: transform;
    }

    .curtain.is-active {
      transform: translateY(0);
      pointer-events: auto;
    }

    .curtain__content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: clamp(20px, 4vw, 36px);
      opacity: 0;
      transform: translateY(12px);
      transition: opacity 240ms ease 100ms, transform 360ms var(--ease-out-expo) 80ms;
    }

    .curtain.is-active .curtain__content {
      opacity: 1;
      transform: translateY(0);
    }

    .curtain__mark {
      display: flex;
      justify-content: center;
      font-size: clamp(40px, 11vw, 104px);
      line-height: 0.9;
      letter-spacing: -0.035em;
      white-space: nowrap;
    }

    .curtain__letter {
      display: inline-block;
      animation: none;
    }

    .curtain.is-active .curtain__letter {
      animation: logoAssemble 640ms steps(3, end) both;
      animation-delay: calc(var(--letter-index) * 28ms);
    }

    .curtain__shoe {
      display: block;
      width: clamp(150px, 30vw, 240px);
      height: auto;
      filter: drop-shadow(0 10px 20px rgba(28, 27, 26, 0.24));
      transform-origin: center;
      animation: none;
    }

    .curtain.is-active .curtain__shoe {
      animation: sneakerSpin 1s linear infinite;
    }

    @keyframes logoAssemble {
      0% {
        opacity: 0;
        filter: blur(8px);
        transform: translate3d(0, -22px, 0) skewX(26deg);
        text-shadow: -5px 0 rgba(255, 255, 255, 0.7), 5px 0 rgba(28, 27, 26, 0.6);
      }

      28% {
        opacity: 0.8;
        filter: blur(2px);
        transform: translate3d(-4px, 4px, 0) skewX(-14deg);
      }

      52% {
        opacity: 1;
        filter: blur(0);
        transform: translate3d(3px, -2px, 0) skewX(8deg);
        text-shadow: 3px 0 rgba(255, 255, 255, 0.5), -3px 0 rgba(28, 27, 26, 0.5);
      }

      100% {
        opacity: 1;
        filter: none;
        transform: none;
        text-shadow: none;
      }
    }

    @keyframes sneakerSpin {
      to { transform: rotate(360deg); }
    }

    @media (prefers-reduced-motion: reduce) {
      .curtain__content {
        transition: none;
      }

      .curtain__letter,
      .curtain__shoe {
        animation: none !important;
      }
    }
  `,
})
export class RouteCurtainComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly transition = inject(TransitionService);

  readonly active = signal(false);
  readonly routeLabel = signal('DR');
  readonly isVisible = computed(() => this.active() || this.transition.isLoading());
  readonly displayLabel = computed(() =>
    this.transition.isLoading() ? this.transition.loadingLabel() : this.routeLabel()
  );
  readonly labelLetters = computed(() => Array.from(this.displayLabel()));
  readonly announcement = computed(() => this.isVisible() ? `Loading ${this.displayLabel()}` : '');

  private timerId: ReturnType<typeof setTimeout> | null = null;
  private startedAt = 0;
  private readonly minHoldMs = 1000;

  constructor() {
    const sub = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        if (this.timerId !== null) clearTimeout(this.timerId);
        const url = event.url.split(/[?#]/, 1)[0];
        this.routeLabel.set(url === '/' ? 'DRIFTRUN' : 'DR');
        this.startedAt = performance.now();
        this.active.set(true);
        this.transition.isNavigating.set(true);
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
        const remaining = Math.max(0, this.minHoldMs - (performance.now() - this.startedAt));
        this.timerId = setTimeout(() => {
          this.active.set(false);
          this.transition.isNavigating.set(false);
          this.timerId = null;
        }, remaining);
      }
    });

    this.destroyRef.onDestroy(() => {
      sub.unsubscribe();
      if (this.timerId !== null) clearTimeout(this.timerId);
      this.transition.isNavigating.set(false);
    });
  }
}
