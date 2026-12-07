import { DestroyRef, Injectable, NgZone, inject, signal } from '@angular/core';
export type FrameCallback = (timeMs: number, deltaMs: number) => void;

@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly subscribers = new Set<FrameCallback>();
  private rafId: number | null = null;
  private lastTime = 0;

  readonly motionEnabled = signal<boolean>(true);

  constructor() {
    this.destroyRef.onDestroy(() => this.stopLoop());
  }

  registerFrameCallback(cb: FrameCallback): () => void {
    this.subscribers.add(cb);
    if (this.subscribers.size === 1) this.startLoop();
    return () => {
      this.subscribers.delete(cb);
      if (this.subscribers.size === 0) this.stopLoop();
    };
  }

  private startLoop(): void {
    if (typeof window === 'undefined' || this.rafId !== null) return;
    this.lastTime = performance.now();
    this.ngZone.runOutsideAngular(() => {
      const tick = (now: number): void => {
        const delta = Math.min(now - this.lastTime, 64);
        this.lastTime = now;
        for (const cb of this.subscribers) cb(now, delta);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    });
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
