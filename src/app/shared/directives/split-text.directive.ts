import { Directive, ElementRef, OnInit, effect, inject, input } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

@Directive({
  selector: '[appSplitText]',
  standalone: true,
})
export class SplitTextDirective implements OnInit {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);

  readonly revealDelayMs = input<number>(0);

  constructor() {
    effect(() => {
      const enabled = this.motion.motionEnabled();
      const host = this.el.nativeElement;
      if (!enabled) {
        host.style.clipPath = 'none';
        host.style.transform = 'none';
        host.style.opacity = '1';
      }
    });
  }

  ngOnInit(): void {
    const host = this.el.nativeElement;
    if (!this.motion.motionEnabled()) return;

    host.style.willChange = 'transform, clip-path, opacity';
    host.style.clipPath = 'inset(0 0 100% 0)';
    host.style.transform = 'translate3d(0, 36px, 0)';
    host.style.opacity = '0.01';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        host.style.transition = `transform var(--dur-slow) var(--ease-out-expo) ${this.revealDelayMs()}ms, clip-path var(--dur-slow) var(--ease-out-expo) ${this.revealDelayMs()}ms, opacity 220ms ease ${this.revealDelayMs()}ms`;
        host.style.clipPath = 'inset(0 0 -12% 0)';
        host.style.transform = 'translate3d(0, 0, 0)';
        host.style.opacity = '1';
      });
    });

    setTimeout(() => {
      host.style.willChange = 'auto';
      host.style.clipPath = 'none';
    }, this.revealDelayMs() + 720);
  }
}
