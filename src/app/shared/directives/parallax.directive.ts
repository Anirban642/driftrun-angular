import { AfterViewInit, DestroyRef, Directive, ElementRef, NgZone, inject, input } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

@Directive({
  selector: '[appParallax]',
  standalone: true,
})
export class ParallaxDirective implements AfterViewInit {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly ngZone = inject(NgZone);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly depth = input<number>(18);
  readonly wobbleDeg = input<number>(0);

  private targetX = 0;
  private targetY = 0;
  private curX = 0;
  private curY = 0;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const host = this.el.nativeElement;

    this.ngZone.runOutsideAngular(() => {
      const onPointerMove = (e: PointerEvent): void => {
        if (!this.motion.motionEnabled() || e.pointerType !== 'mouse') return;
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        this.targetX = nx * this.depth();
        this.targetY = ny * this.depth();
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const unregister = this.motion.registerFrameCallback((timeMs) => {
        if (!this.motion.motionEnabled()) {
          host.style.transform = '';
          return;
        }
        this.curX += (this.targetX - this.curX) * 0.08;
        this.curY += (this.targetY - this.curY) * 0.08;
        const idleWobble = this.wobbleDeg() ? Math.sin(timeMs * 0.0022) * this.wobbleDeg() : 0;
        host.style.transform = `translate3d(${this.curX.toFixed(2)}px, ${this.curY.toFixed(2)}px, 0) rotate(${idleWobble.toFixed(2)}deg)`;
      });

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('pointermove', onPointerMove);
        unregister();
      });
    });
  }
}
