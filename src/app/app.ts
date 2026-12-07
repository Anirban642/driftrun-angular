import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CartDrawerComponent } from './shared/components/cart-drawer/cart-drawer.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { MarqueeComponent } from './shared/components/marquee/marquee.component';
import { NavComponent } from './shared/components/nav/nav.component';
import { RouteCurtainComponent } from './shared/components/route-curtain/route-curtain.component';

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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-route-curtain />
    <app-nav />
    <main id="main-content" class="app-main">
      <router-outlet />
    </main>
    <app-marquee />
    <app-footer />
    <app-cart-drawer />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .app-main {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
  `,
})
export class App {}
