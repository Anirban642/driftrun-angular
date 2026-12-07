import { DestroyRef, Injectable, NgZone, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ScrollService {
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  readonly scrollY = signal<number>(0);
  readonly velocity = signal<number>(0);
  readonly direction = signal<1 | -1>(1);
  private lastY = 0;
  private lastTs = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (typeof window === 'undefined') return;
    this.lastY = window.scrollY;
    this.lastTs = performance.now();
    this.ngZone.runOutsideAngular(() => {
      const onScroll = (): void => {
        const now = performance.now(), y = window.scrollY, dy = y - this.lastY, dt = Math.max(now - this.lastTs, 16);
        this.lastY = y; this.lastTs = now; this.scrollY.set(y);
        if (dy !== 0) {
          this.direction.set(dy > 0 ? 1 : -1);
          this.velocity.set(Math.min(Math.abs(dy / dt) * 1000, 3200));
        }
        if (this.timer !== null) clearTimeout(this.timer);
        this.timer = setTimeout(() => this.velocity.set(0), 120);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      this.destroyRef.onDestroy(() => { window.removeEventListener('scroll', onScroll); if (this.timer !== null) clearTimeout(this.timer); });
    });
  }
}
