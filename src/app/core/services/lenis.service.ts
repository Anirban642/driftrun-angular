import { DestroyRef, Injectable, effect, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import type Lenis from 'lenis';
import { CartService } from './cart.service';
import { MotionService } from './motion.service';
import { TransitionService } from './transition.service';

@Injectable({ providedIn: 'root' })
export class LenisService {
  private readonly router = inject(Router);
  private readonly motion = inject(MotionService);
  private readonly cart = inject(CartService);
  private readonly transition = inject(TransitionService);
  private readonly destroyRef = inject(DestroyRef);

  private lenis: Lenis | null = null;
  private gsap: typeof import('gsap').default | null = null;
  private tickerCb: ((time: number) => void) | null = null;
  private updateScrollTrigger: (() => void) | null = null;
  private removeTicker: (() => void) | null = null;
  private refreshScrollTrigger: (() => void) | null = null;
  private motionLibrariesReady = false;
  private initialized = false;
  private destroyed = false;

  constructor() {
    effect(() => {
      this.motion.motionEnabled();
      if (this.motionLibrariesReady) this.syncMotion();
      this.syncScrollLock();
    });
  }

  init(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    const navSub = this.router.events.subscribe((ev) => {
      if (ev instanceof NavigationEnd) {
        if (this.lenis) {
          this.lenis.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
        setTimeout(() => this.refreshScrollTrigger?.(), 120);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      navSub.unsubscribe();
      this.removeTicker?.();
      this.lenis?.destroy();
      this.lenis = null;
    });

    void this.loadMotionLibraries().catch((error: unknown) => {
      console.error('Unable to load smooth-scrolling libraries.', error);
    });
  }

  private async loadMotionLibraries(): Promise<void> {
    const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    if (this.destroyed) return;

    this.gsap = gsap;
    gsap.registerPlugin(ScrollTrigger);
    this.updateScrollTrigger = ScrollTrigger.update;
    this.refreshScrollTrigger = () => ScrollTrigger.refresh();
    this.motionLibrariesReady = true;
    this.syncMotion();
    this.refreshScrollTrigger();
  }

  private syncMotion(): void {
    const gsap = this.gsap;
    if (!gsap || this.destroyed) return;

    if (!this.motion.motionEnabled()) {
      this.removeTicker?.();
      this.removeTicker = null;
      this.tickerCb = null;
      this.lenis?.destroy();
      this.lenis = null;
      this.refreshScrollTrigger?.();
      return;
    }

    if (this.lenis) return;
    void import('lenis').then(({ default: Lenis }) => {
      if (this.destroyed || !this.motion.motionEnabled() || this.lenis) return;

      this.lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      if (this.updateScrollTrigger) this.lenis.on('scroll', this.updateScrollTrigger);
      this.tickerCb = (time: number) => {
        this.lenis?.raf(time * 1000);
      };
      gsap.ticker.add(this.tickerCb);
      this.removeTicker = () => {
        if (this.tickerCb) gsap.ticker.remove(this.tickerCb);
      };
      gsap.ticker.lagSmoothing(0);
      this.syncScrollLock();
    }).catch((error: unknown) => {
      console.error('Unable to initialize smooth scrolling.', error);
    });
  }

  refresh(): void {
    if (typeof window !== 'undefined') {
      this.refreshScrollTrigger?.();
    }
  }

  scrollToTop(): void {
    if (this.lenis) {
      this.lenis.scrollTo(0);
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private syncScrollLock(): void {
    const blocked =
      this.cart.drawerOpen() || this.transition.isLoading() || this.transition.isNavigating();
    if (blocked) this.lenis?.stop();
    else this.lenis?.start();
  }
}
