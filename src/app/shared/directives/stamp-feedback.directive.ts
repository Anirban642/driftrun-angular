import {
  Directive,
  ElementRef,
  HostListener,
  Renderer2,
  inject,
  input,
} from '@angular/core';
import gsap from 'gsap';
import { MotionService } from '../../core/services/motion.service';

export type ButtonFeedbackVariant =
  | 'hop'
  | 'lace'
  | 'spin'
  | 'stamp'
  | 'stitch'
  | 'squash';

@Directive({
  selector: '[appStampFeedback]',
  standalone: true,
})
export class StampFeedbackDirective {
  readonly variant = input<ButtonFeedbackVariant>('squash');

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly motion = inject(MotionService);
  private timer: ReturnType<typeof setTimeout> | null = null;

  @HostListener('click')
  onClick(): void {
    const host = this.el.nativeElement;
    if (this.timer) {
      clearTimeout(this.timer);
    }
    this.renderer.setAttribute(host, 'data-stamped', this.variant());
    this.timer = setTimeout(() => {
      this.renderer.removeAttribute(host, 'data-stamped');
      this.timer = null;
    }, 550);

    if (!this.motion.motionEnabled()) return;

    const v = this.variant();
    if (v === 'hop') {
      gsap.fromTo(host, { y: 0 }, { y: -6, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' });
    } else if (v === 'spin') {
      gsap.fromTo(host, { rotation: 0 }, { rotation: -12, duration: 0.16, yoyo: true, repeat: 1 });
    } else if (v === 'stamp') {
      gsap.fromTo(host, { scale: 1.08 }, { scale: 1, duration: 0.22, ease: 'back.out(2)' });
    } else {
      gsap.fromTo(host, { scaleX: 1.04, scaleY: 0.94 }, { scaleX: 1, scaleY: 1, duration: 0.2, ease: 'power2.out' });
    }
  }
}
