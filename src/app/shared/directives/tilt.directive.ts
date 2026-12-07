import { AfterViewInit, DestroyRef, Directive, ElementRef, NgZone, inject, input } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

@Directive({
  selector: '[appTilt]',
  standalone: true,
})
export class TiltDirective implements AfterViewInit {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly ngZone = inject(NgZone);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly maxTiltDeg = input<number>(6);
  readonly floatAmpPx = input<number>(5);

  private targetRx = 0;
  private targetRy = 0;
  private curRx = 0;
  private curRy = 0;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const host = this.el.nativeElement;

    this.ngZone.runOutsideAngular(() => {
      const onMove = (e: PointerEvent): void => {
        if (!this.motion.motionEnabled() || e.pointerType !== 'mouse') return;
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        this.targetRy = nx * this.maxTiltDeg();
        this.targetRx = -ny * this.maxTiltDeg();
      };

      window.addEventListener('pointermove', onMove, { passive: true });

      const unregister = this.motion.registerFrameCallback((timeMs) => {
        if (!this.motion.motionEnabled()) {
          host.style.transform = '';
          return;
        }
        this.curRx += (this.targetRx - this.curRx) * 0.07;
        this.curRy += (this.targetRy - this.curRy) * 0.07;
        const floatY = Math.sin(timeMs * 0.002) * this.floatAmpPx();
        host.style.transform = `perspective(900px) translate3d(0, ${floatY.toFixed(2)}px, 0) rotateX(${this.curRx.toFixed(2)}deg) rotateY(${this.curRy.toFixed(2)}deg)`;
      });

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('pointermove', onMove);
        unregister();
      });
    });
  }
}
