import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';

@Component({
  selector: 'app-route-curtain',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="curtain"
      [class.is-active]="active()"
      aria-hidden="true"
    >
      <span class="curtain__mark display-type">DRIFTRUN</span>
    </div>
  `,
  styles: `
    .curtain {
      position: fixed;
      inset: 0;
      z-index: var(--z-curtain);
      background: var(--color-tomato-deep);
      color: var(--color-ink);
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      transform: translateY(102%);
      transition: transform 420ms var(--ease-out-expo);
      will-change: transform;
    }

    .curtain.is-active {
      transform: translateY(0%);
      pointer-events: auto;
    }

    .curtain__mark {
      font-size: clamp(28px, 5vw, 56px);
      letter-spacing: -0.02em;
      opacity: 0;
      transform: translateY(12px);
      transition: opacity 280ms ease 120ms, transform 360ms var(--ease-out-expo) 100ms;
    }

    .curtain.is-active .curtain__mark {
      opacity: 1;
      transform: translateY(0);
    }
  `,
})
export class RouteCurtainComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly active = signal<boolean>(false);
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private startedAt = 0;
  private readonly minHoldMs = 680;

  constructor() {
    const sub = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        if (this.timerId) clearTimeout(this.timerId);
        this.startedAt = performance.now();
        this.active.set(true);
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
        const elapsed = performance.now() - this.startedAt;
        const remaining = Math.max(260, this.minHoldMs - elapsed);
        this.timerId = setTimeout(() => this.active.set(false), remaining);
      }
    });

    this.destroyRef.onDestroy(() => {
      sub.unsubscribe();
      if (this.timerId) clearTimeout(this.timerId);
    });
  }
}
