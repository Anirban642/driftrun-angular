import { DestroyRef, Directive, ElementRef, NgZone, inject, input } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

@Directive({
  selector: '[appMagnet]',
  standalone: true,
})
export class MagnetDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly ngZone = inject(NgZone);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly magnetStrength = input<number>(0.22);

  constructor() {
    if (typeof window === 'undefined') return;
    const host = this.el.nativeElement;

    this.ngZone.runOutsideAngular(() => {
      const onMove = (e: PointerEvent): void => {
        if (!this.motion.motionEnabled() || e.pointerType !== 'mouse') return;
        const rect = host.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * this.magnetStrength();
        const dy = (e.clientY - (rect.top + rect.height / 2)) * this.magnetStrength();
        host.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      };

      const onLeave = (): void => {
        host.style.transform = 'translate3d(0, 0, 0)';
      };

      host.addEventListener('pointermove', onMove, { passive: true });
      host.addEventListener('pointerleave', onLeave, { passive: true });

      this.destroyRef.onDestroy(() => {
        host.removeEventListener('pointermove', onMove);
        host.removeEventListener('pointerleave', onLeave);
      });
    });
  }
}
