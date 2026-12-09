import { ChangeDetectionStrategy, Component, HostListener, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { FULL_MENU_ITEMS, PRIMARY_NAV_ITEMS, SITE_BRAND } from '../../../data/site.data';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="nav-bar">
      <div class="nav-bar__inner">
        <a routerLink="/" class="wordmark display-type" (click)="closeMenu()">{{ brand.wordmark }}</a>

        <div class="nav-right">
          <nav class="nav-desktop" aria-label="Primary navigation">
            @for (item of primaryItems; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="is-active"
                class="nav-desktop__link display-type"
                (click)="closeMenu()"
              >
                {{ item.label }}
              </a>
            }
          </nav>

          @if (auth.isAuthenticated()) {
            <a
              routerLink="/account"
              routerLinkActive="is-active"
              class="nav-account-pill display-type"
              (click)="closeMenu()"
            >
              {{ auth.firstName() }} · Orders
            </a>
          } @else {
            <a
              routerLink="/login"
              routerLinkActive="is-active"
              class="nav-account-pill display-type"
              (click)="closeMenu()"
            >
              Sign In
            </a>
          }

          @if (cart.totalCount() > 0) {
            <button
              type="button"
              class="nav-cart-pill display-type"
              [class.is-bumping]="bumping()"
              (click)="cart.openDrawer()"
            >
              Bag ({{ cart.totalCount() }})
            </button>
          }

          <app-button size="sm" [ariaExpanded]="menuOpen()" (pressed)="toggleMenu()">
            {{ menuOpen() ? 'Close' : 'Menu' }}
          </app-button>
        </div>
      </div>
    </header>

    @if (menuOpen()) {
      <div
        class="menu-overlay"
        animate.enter="menu-enter"
        animate.leave="menu-leave"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <div class="menu-overlay__inner">
          <nav class="menu-overlay__links" aria-label="All pages">
            @for (item of menuItems; track item.path; let i = $index) {
              <a
                [routerLink]="item.path"
                routerLinkActive="is-active"
                [routerLinkActiveOptions]="{ exact: item.path === '/' }"
                class="menu-overlay__link display-type"
                (click)="closeMenu()"
              >
                <span class="menu-overlay__num">0{{ i + 1 }}</span>
                <span>{{ item.label }}</span>
              </a>
            }
            <a
              [routerLink]="auth.isAuthenticated() ? '/account' : '/login'"
              class="menu-overlay__link display-type"
              (click)="closeMenu()"
            >
              <span class="menu-overlay__num">0{{ menuItems.length + 1 }}</span>
              <span>{{ auth.isAuthenticated() ? 'Account & Orders' : 'Sign In / Register' }}</span>
            </a>
          </nav>

          <div class="menu-overlay__footer">
            <span>{{ brand.tagline }}</span>
            <span>ALL-INDIA EXPRESS DELIVERY</span>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .nav-bar {
      position: sticky;
      top: 0;
      z-index: var(--z-nav);
      width: 100%;
      height: var(--nav-height);
      background: var(--color-cream);
      border-bottom: 1px solid rgba(28, 27, 26, 0.14);
    }

    .nav-bar__inner {
      height: 100%;
      max-width: 1560px;
      margin: 0 auto;
      padding: 0 var(--gutter-mobile);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    @media (min-width: 810px) {
      .nav-bar__inner {
        padding: 0 var(--gutter-tablet);
      }
    }

    @media (min-width: 1440px) {
      .nav-bar__inner {
        padding: 0 var(--gutter-desktop);
      }
    }

    .wordmark {
      position: relative;
      display: inline-block;
      font-size: 18px;
      line-height: 1;
      color: var(--color-ink);
      padding-bottom: 4px;
    }

    .wordmark::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2.5px;
      background: var(--color-ink);
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    @media (min-width: 1440px) {
      .nav-right {
        gap: var(--space-6);
      }
    }

    .nav-desktop {
      display: none;
      align-items: center;
      gap: var(--space-8);
    }

    @media (min-width: 1024px) {
      .nav-desktop {
        display: flex;
      }
    }

    .nav-desktop__link {
      font-size: 12px;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      position: relative;
      padding: 6px 2px;
      transition: color var(--dur-fast) ease;
    }

    .nav-desktop__link::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      background: var(--color-tomato-deep);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform var(--dur-fast) var(--ease-out-expo);
    }

    .nav-desktop__link:hover,
    .nav-desktop__link.is-active {
      color: var(--color-tomato-deep);
    }

    .nav-desktop__link:hover::after,
    .nav-desktop__link.is-active::after {
      transform: scaleX(1);
    }

    .nav-account-pill {
      font-size: 10px;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      background: var(--color-sky);
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
    }

    .nav-account-pill:hover,
    .nav-account-pill.is-active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .nav-cart-pill {
      font-size: 10px;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      padding: 8px 14px;
      border-radius: var(--radius-sm);
      background: var(--color-tomato);
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
      transition: transform var(--dur-fast) var(--ease-spring), background var(--dur-fast) ease;
    }

    .nav-cart-pill.is-bumping {
      transform: scale(1.16);
      background: var(--color-sky);
    }

    .menu-overlay {
      position: fixed;
      inset: var(--nav-height) 0 0 0;
      z-index: var(--z-drawer);
      background: var(--color-cream);
      border-top: 1px solid var(--color-ink);
      overflow-y: auto;
    }

    .menu-enter {
      animation: menuIn 240ms var(--ease-out-expo) both;
    }

    .menu-leave {
      animation: menuOut 180ms ease-in both;
    }

    @keyframes menuIn {
      from { opacity: 0; transform: translateY(-12px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes menuOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(-8px); }
    }

    .menu-overlay__inner {
      min-height: 100%;
      max-width: 1560px;
      margin: 0 auto;
      padding: var(--space-8) var(--gutter-mobile);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    @media (min-width: 810px) {
      .menu-overlay__inner {
        padding: var(--space-10) var(--gutter-tablet);
      }
    }

    @media (min-width: 1440px) {
      .menu-overlay__inner {
        padding: var(--space-12) var(--gutter-desktop);
      }
    }

    .menu-overlay__links {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);
    }

    @media (min-width: 960px) {
      .menu-overlay__links {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        column-gap: var(--space-12);
        row-gap: var(--space-5);
      }
    }

    .menu-overlay__link {
      display: inline-flex;
      align-items: baseline;
      gap: var(--space-3);
      font-size: clamp(28px, 4.2vw, 50px);
      line-height: 1.05;
      padding: 4px 0;
      transition: transform var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) ease;
    }

    .menu-overlay__num {
      font-size: 12px;
      opacity: 0.55;
    }

    .menu-overlay__link:hover,
    .menu-overlay__link.is-active {
      color: var(--color-tomato-deep);
      transform: translateX(10px);
    }

    .menu-overlay__footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding-top: var(--space-5);
      margin-top: var(--space-8);
      border-top: 1px solid rgba(28, 27, 26, 0.25);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.03em;
    }
  `,
})
export class NavComponent {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  readonly brand = SITE_BRAND;
  readonly primaryItems = PRIMARY_NAV_ITEMS;
  readonly menuItems = FULL_MENU_ITEMS;
  readonly menuOpen = signal<boolean>(false);
  readonly bumping = signal<boolean>(false);

  private prevCount = 0;

  constructor() {
    effect(() => {
      const count = this.cart.totalCount();
      if (count > this.prevCount) {
        this.bumping.set(true);
        setTimeout(() => this.bumping.set(false), 320);
      }
      this.prevCount = count;
    });
  }

  toggleMenu(): void { this.menuOpen.update((v) => !v); }
  closeMenu(): void { this.menuOpen.set(false); }
  @HostListener('document:keydown.escape') onEscape(): void { if (this.menuOpen()) this.closeMenu(); }
}
