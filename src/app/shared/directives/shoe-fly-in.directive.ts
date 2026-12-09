import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionService } from '../../core/services/motion.service';

export type FlyInVariant = 'slide' | 'bounce' | 'orbit' | 'skid';

@Directive({
  selector: '[appShoeFlyIn]',
  standalone: true,
})
export class ShoeFlyInDirective {
  readonly variant = input<FlyInVariant>('slide');

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const target = this.el.nativeElement;
      if (!this.motion.motionEnabled()) {
        gsap.set(target, { opacity: 1, x: 0, y: 0, rotation: 0 });
        return;
      }

      gsap.registerPlugin(ScrollTrigger);
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const dist = isMobile ? 0 : 140;

      const fromVars: gsap.TweenVars =
        this.variant() === 'bounce'
          ? { x: dist, y: -48, rotation: 14, opacity: 0 }
          : this.variant() === 'orbit'
            ? { x: dist, y: 36, rotation: -18, scale: 0.9, opacity: 0 }
            : this.variant() === 'skid'
              ? { x: dist * 1.2, skewX: -8, rotation: 6, opacity: 0 }
              : { x: dist, rotation: 10, opacity: 0 };

      const ctx = gsap.context(() => {
        gsap.fromTo(target, fromVars, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          skewX: 0,
          opacity: 1,
          ease: this.variant() === 'bounce' ? 'back.out(1.4)' : 'power3.out',
          scrollTrigger: {
            trigger: target,
            start: 'top 90%',
            end: 'top 42%',
            scrub: 0.7,
          },
        });
      }, target);

      this.destroyRef.onDestroy(() => ctx.revert());
    });
  }
}
