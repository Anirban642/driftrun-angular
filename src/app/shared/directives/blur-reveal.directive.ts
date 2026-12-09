import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  effect,
  inject,
  input,
} from '@angular/core';
import type gsap from 'gsap';
import { MotionService } from '../../core/services/motion.service';

type RevealVariant = 'fade-up' | 'fade-left' | 'fade-right' | 'blur-in' | 'scale-in' | 'mask-wipe';
type Gsap = typeof import('gsap').default;
type ScrollTriggerPlugin = typeof import('gsap/ScrollTrigger').ScrollTrigger;

const REVEAL_VARIANTS: readonly RevealVariant[] = [
  'fade-up',
  'fade-left',
  'fade-up',
  'fade-right',
  'blur-in',
  'scale-in',
  'mask-wipe',
];

@Directive({
  selector: '[appBlurReveal], [appReveal]',
  standalone: true,
})
export class BlurRevealDirective {
  readonly appReveal = input(false, { transform: booleanAttribute });

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly contexts = new Map<HTMLElement, gsap.Context>();
  private mutationObserver: MutationObserver | null = null;
  private gsap: Gsap | null = null;
  private scrollTrigger: ScrollTriggerPlugin | null = null;
  private attached = false;
  private destroyed = false;

  constructor() {
    effect(() => {
      const motionEnabled = this.motion.motionEnabled();
      if (!this.gsap || this.destroyed) return;
      if (motionEnabled) this.attach();
      else this.detach();
    });

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.detach();
    });

    afterNextRender(() => {
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
        ([gsapModule, scrollTriggerModule]) => {
          if (this.destroyed) return;
          this.gsap = gsapModule.default;
          this.scrollTrigger = scrollTriggerModule.ScrollTrigger;
          this.gsap.registerPlugin(this.scrollTrigger);
          if (this.motion.motionEnabled()) this.attach();
        }
      ).catch((error: unknown) => {
        console.error('Unable to load scroll reveal animations.', error);
      });
    });
  }

  private attach(): void {
    const gsap = this.gsap;
    const scrollTrigger = this.scrollTrigger;
    if (this.attached || !gsap || !scrollTrigger || this.destroyed) return;

    this.attached = true;
    const host = this.el.nativeElement;
    if (this.appReveal()) this.observeSections(host, gsap, scrollTrigger);
    else this.observeTarget(host, true, 'blur-in', false, gsap, scrollTrigger);
  }

  private detach(): void {
    this.mutationObserver?.disconnect();
    this.mutationObserver = null;
    for (const context of this.contexts.values()) context.revert();
    this.contexts.clear();
    this.attached = false;
  }

  private observeSections(host: HTMLElement, gsap: Gsap, scrollTrigger: ScrollTriggerPlugin): void {
    const scan = (): void => {
      for (const [section, context] of this.contexts) {
        if (!section.isConnected) {
          context.revert();
          this.contexts.delete(section);
        }
      }
      host.querySelectorAll<HTMLElement>('section:not([data-reveal="none"])').forEach((section) => {
        if (this.contexts.has(section)) return;
        const index = this.contexts.size % REVEAL_VARIANTS.length;
        const variant = this.parseVariant(section.dataset['reveal']) ?? REVEAL_VARIANTS[index];
        this.observeTarget(
          section,
          false,
          variant,
          section.hasAttribute('data-reveal-exit'),
          gsap,
          scrollTrigger
        );
      });
    };

    scan();
    this.mutationObserver = new MutationObserver(scan);
    this.mutationObserver.observe(host, { childList: true, subtree: true });
  }

  private observeTarget(
    target: HTMLElement,
    once: boolean,
    variant: RevealVariant,
    revealExit: boolean,
    gsap: Gsap,
    scrollTrigger: ScrollTriggerPlugin
  ): void {
    let revealed = false;
    const context = gsap.context(() => {
      scrollTrigger.create({
        trigger: target,
        start: 'top 88%',
        end: 'bottom top',
        once: once && !revealExit,
        onEnter: () => {
          if (!this.motion.motionEnabled()) return;
          if (revealed && !revealExit) return;
          revealed = true;
          this.animateIn(target, variant, gsap);
        },
        onEnterBack: () => {
          if (!this.motion.motionEnabled()) return;
          if (revealExit || !revealed) {
            revealed = true;
            this.animateIn(target, variant, gsap);
          }
        },
        onLeave: () => {
          if (revealExit && this.motion.motionEnabled()) {
            gsap.to(target, { opacity: 0, y: -28, duration: 0.3, ease: 'power2.in' });
          }
        },
        onLeaveBack: () => {
          if (revealExit && this.motion.motionEnabled()) this.animateIn(target, variant, gsap);
        },
      });
    }, target);
    this.contexts.set(target, context);
  }

  private animateIn(target: HTMLElement, variant: RevealVariant, gsap: Gsap): void {
    gsap.fromTo(
      target,
      this.fromVars(variant),
      { opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)', clipPath: 'inset(0 0 0 0)', duration: 0.65, ease: 'power3.out', clearProps: 'filter,clipPath' }
    );

    const items = target.querySelectorAll<HTMLElement>('[data-reveal-item]');
    if (items.length) {
      gsap.fromTo(
        items,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: Math.max(0, Number(target.dataset['revealStagger']) || 0.08),
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }
  }

  private fromVars(variant: RevealVariant): gsap.TweenVars {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 767px)').matches &&
      (variant === 'blur-in' || variant === 'mask-wipe')
    ) {
      return { opacity: 0, y: 20 };
    }

    switch (variant) {
      case 'fade-left':
        return { opacity: 0, x: 28 };
      case 'fade-right':
        return { opacity: 0, x: -28 };
      case 'blur-in':
        return { opacity: 0, y: 14, filter: 'blur(8px)' };
      case 'scale-in':
        return { opacity: 0, scale: 0.96 };
      case 'mask-wipe':
        return { opacity: 0, clipPath: 'inset(0 100% 0 0)' };
      default:
        return { opacity: 0, y: 24 };
    }
  }

  private parseVariant(value: string | undefined): RevealVariant | null {
    return value && REVEAL_VARIANTS.includes(value as RevealVariant)
      ? (value as RevealVariant)
      : null;
  }
}
