import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { LenisService } from './core/services/lenis.service';
import { CartDrawerComponent } from './shared/components/cart-drawer/cart-drawer.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { MarqueeComponent } from './shared/components/marquee/marquee.component';
import { NavComponent } from './shared/components/nav/nav.component';
import { RouteCurtainComponent } from './shared/components/route-curtain/route-curtain.component';
import { ToastComponent } from './shared/components/toast/toast.component';
import { BlurRevealDirective } from './shared/directives/blur-reveal.directive';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavComponent,
    MarqueeComponent,
    FooterComponent,
    CartDrawerComponent,
    RouteCurtainComponent,
    ToastComponent,
    BlurRevealDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-route-curtain />
    <app-nav />
    <main id="main-content" class="app-main" appReveal>
      <router-outlet />
    </main>
    <app-marquee />
    <app-footer />
    <app-cart-drawer />
    <app-toast />
  `,
  host: {
    '[class.drop-theme]': 'dropTheme()',
  },
  styles: `
    :host {
      --color-cream: #F4EDE1;
      --color-ink: #171716;
      --color-ink-muted: #555955;
      --color-tomato: var(--color-ink);
      --color-tomato-deep: var(--color-ink);
      --curtain-background: var(--color-cream);
      --curtain-foreground: var(--color-ink);
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      color: var(--color-ink);
      background: var(--color-cream);
    }

    :host(.drop-theme) {
      --color-cream: #F4EFE6;
      --color-ink: #1C1B1A;
      --color-ink-muted: #5c5852;
      --color-tomato: #D83922;
      --color-tomato-deep: #E43819;
      --curtain-background: var(--color-tomato-deep);
      --curtain-foreground: var(--color-cream);
    }

    .app-main {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
  `,
})
export class App {
  private readonly lenis = inject(LenisService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly dropTheme = signal(this.isDropRoute(this.router.url));

  constructor() {
    const subscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.dropTheme.set(this.isDropRoute(event.urlAfterRedirects)));
    this.destroyRef.onDestroy(() => subscription.unsubscribe());

    afterNextRender(() => {
      this.lenis.init();
    });
  }

  private isDropRoute(url: string): boolean {
    const path = url.split(/[?#]/, 1)[0];
    return (
      path === '/drop' ||
      path.startsWith('/drop/') ||
      path === '/product/offcut-01'
    );
  }
}
