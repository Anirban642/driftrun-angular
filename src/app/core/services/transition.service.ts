import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MotionService } from './motion.service';

@Injectable({ providedIn: 'root' })
export class TransitionService {
  private readonly router = inject(Router);
  private readonly motion = inject(MotionService);
  readonly wiping = signal<boolean>(false);

  navigateWithWipe(url: string): void {
    if (this.router.url === url) return;
    if (!this.motion.motionEnabled()) { void this.router.navigateByUrl(url); return; }
    this.wiping.set(true);
    setTimeout(() => { void this.router.navigateByUrl(url); }, 260);
    setTimeout(() => { this.wiping.set(false); }, 560);
  }
}
