import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { MotionService } from '../../../core/services/motion.service';
import { ThemeTintService } from '../../../core/services/theme-tint.service';

interface DustPuff {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

@Component({
  selector: 'app-cursor-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      @for (p of puffs(); track p.id) {
        <span
          class="dust-puff"
          [style.transform]="'translate3d(' + p.x + 'px, ' + p.y + 'px, 0)'"
          aria-hidden="true"
        ></span>
      }
      <div
        class="sneaker-cursor"
        [class.is-stepping]="stepping()"
        [style.transform]="
          'translate3d(' + x() + 'px, ' + y() + 'px, 0) rotate(' + tilt() + 'deg)'
        "
        aria-hidden="true"
      >
        <svg width="26" height="18" viewBox="0 0 26 18" fill="none">
          <path
            d="M2 12 L7 5 L12 6 L16 10 L24 11 C25 11 25 14 23 14 L2 14 Z"
            [attr.fill]="tint.activeTint().accentHex"
            stroke="#1C1B1A"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
          <line x1="2" y1="14" x2="24" y2="14" stroke="#F4EFE6" stroke-width="2" />
        </svg>
        @if (label()) {
          <span class="cursor-tag display-type">{{ label() }}</span>
        }
      </div>
    }
  `,
  styles: `
    :host-context(body.has-sneaker-cursor) * {
      cursor: none !important;
    }

    :host-context(body.has-sneaker-cursor) input,
    :host-context(body.has-sneaker-cursor) textarea,
    :host-context(body.has-sneaker-cursor) select {
      cursor: text !important;
    }

    .sneaker-cursor {
      position: fixed;
      top: -12px;
      left: -23px;
      z-index: 9998;
      pointer-events: none;
      display: flex;
      align-items: center;
      gap: 6px;
      will-change: transform;
      transition: transform 80ms linear;
    }

    .sneaker-cursor.is-stepping svg {
      transform: scale(0.86) rotate(-10deg);
    }

    .cursor-tag {
      padding: 3px 7px;
      background: var(--color-ink);
      color: var(--color-cream);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 9px;
      letter-spacing: 0.08em;
    }

    .dust-puff {
      position: fixed;
      top: 0;
      left: 0;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--color-ink);
      opacity: 0.35;
      pointer-events: none;
      z-index: 9997;
      animation: puffFade 320ms ease-out forwards;
    }

    @keyframes puffFade {
      to {
        opacity: 0;
        transform: scale(2.2);
      }
    }

    @media (hover: none), (pointer: coarse) {
      .sneaker-cursor,
      .dust-puff {
        display: none;
      }
    }
  `,
})
export class CursorBadgeComponent {
  readonly tint = inject(ThemeTintService);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly visible = signal(false);
  readonly stepping = signal(false);
  readonly label = signal('');
  readonly x = signal(-100);
  readonly y = signal(-100);
  readonly tilt = signal(0);
  readonly puffs = signal<DustPuff[]>([]);

  private lastX = 0;
  private puffSeq = 0;

  constructor() {
    afterNextRender(() => {
      if (
        typeof window === 'undefined' ||
        !this.motion.motionEnabled() ||
        window.matchMedia('(pointer: coarse)').matches
      ) {
        return;
      }

      document.body.classList.add('has-sneaker-cursor');

      const onMove = (e: PointerEvent) => {
        const el = e.target as HTMLElement | null;
        const isInput = !!el?.closest('input, textarea, select, [contenteditable]');
        const isRazorpay = !!el?.closest('.razorpay-container, iframe[src*="razorpay"]');
        if (isInput || isRazorpay) {
          this.visible.set(false);
          return;
        }

        const dx = e.clientX - this.lastX;
        this.lastX = e.clientX;
        this.tilt.set(Math.max(-18, Math.min(18, dx * 0.9)));
        this.x.set(e.clientX);
        this.y.set(e.clientY);
        this.visible.set(true);

        const tagTarget = el?.closest<HTMLElement>('[data-cursor]');
        this.label.set(tagTarget?.dataset['cursor'] ?? '');

        if (Math.abs(dx) > 18) {
          const id = ++this.puffSeq;
          this.puffs.update((list) => [...list.slice(-4), { id, x: e.clientX, y: e.clientY }]);
          setTimeout(() => {
            this.puffs.update((list) => list.filter((p) => p.id !== id));
          }, 320);
        }
      };

      const onDown = () => this.stepping.set(true);
      const onUp = () => this.stepping.set(false);
      const onLeave = () => this.visible.set(false);

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });
      document.addEventListener('mouseleave', onLeave);

      this.destroyRef.onDestroy(() => {
        document.body.classList.remove('has-sneaker-cursor');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        document.removeEventListener('mouseleave', onLeave);
      });
    });
  }
}
