import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MotionService } from './motion.service';

@Injectable({ providedIn: 'root' })
export class TransitionService {
  private readonly router = inject(Router);
  private readonly motion = inject(MotionService);
  readonly isLoading = signal<boolean>(false);
  readonly isNavigating = signal<boolean>(false);
  readonly loadingLabel = signal<string>('DRIFTRUN');

  private safetyTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly gsapModule = import('gsap');

  showLoading(label = 'DRIFTRUN', safetyTimeoutMs = 15000): void {
    if (this.safetyTimer) {
      clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    this.loadingLabel.set(label);
    this.isLoading.set(true);
    this.safetyTimer = setTimeout(() => {
      this.hideLoading();
    }, safetyTimeoutMs);
  }

  hideLoading(): void {
    if (this.safetyTimer) {
      clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    this.isLoading.set(false);
    this.loadingLabel.set('DRIFTRUN');
  }

  takeOffTo(url: string, shoeEl?: HTMLElement | null): void {
    if (this.router.url === url) return;
    if (!this.motion.motionEnabled() || !shoeEl) {
      void this.router.navigateByUrl(url);
      return;
    }
    void this.gsapModule.then(({ default: gsap }) => {
      gsap.to(shoeEl, {
        y: -36,
        scale: 1.18,
        rotation: -6,
        opacity: 0,
        duration: 0.42,
        ease: 'power3.in',
        onComplete: () => {
          void this.router.navigateByUrl(url);
        },
      });
    });
  }

}
