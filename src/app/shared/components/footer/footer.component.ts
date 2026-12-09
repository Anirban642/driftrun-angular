import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LenisService } from '../../../core/services/lenis.service';
import { SITE_BRAND } from '../../../data/site.data';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <div class="footer__top">
        <div class="footer__cols">
          <div class="footer__col">
            <span class="footer__label display-type">SHOP</span>
            <a routerLink="/drop">The Drop</a>
            <a routerLink="/product/offcut-01">Offcut 01</a>
            <a routerLink="/preview">Styling Studio</a>
          </div>
          <div class="footer__col">
            <span class="footer__label display-type">STUDIO</span>
            <a routerLink="/about">About</a>
            <a routerLink="/faq">FAQ</a>
            <a routerLink="/contact">Contact</a>
          </div>
          <div class="footer__col">
            <span class="footer__label display-type">LEGAL</span>
            <a routerLink="/privacy">Privacy</a>
            <a routerLink="/terms">Terms</a>
            <a routerLink="/account">Orders</a>
          </div>
        </div>

        <button type="button" class="footer__top-btn display-type" (click)="scrollTop()">
          BACK TO TOP ↑
        </button>
      </div>

      <div class="footer__wordmark display-type" aria-hidden="true">DRIFTRUN</div>
      <p class="footer__disclaimer">{{ disclaimer }}</p>
    </footer>
  `,
  styles: `
    .footer {
      width: 100%;
      background: var(--color-cream);
      border-top: 1.5px solid var(--color-ink);
      padding: clamp(28px, 5vw, 48px) clamp(16px, 4vw, 64px) 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .footer__top {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
    }

    .footer__cols {
      display: flex;
      flex-wrap: wrap;
      gap: clamp(24px, 5vw, 56px);
    }

    .footer__col {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 13px;
    }

    .footer__col a {
      color: var(--color-ink);
      text-decoration: none;
    }

    .footer__col a:hover {
      text-decoration: underline;
    }

    .footer__label {
      font-size: 11px;
      letter-spacing: 0.1em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .footer__top-btn {
      padding: 10px 16px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-ink);
      color: var(--color-cream);
      font-size: 11px;
      letter-spacing: 0.08em;
      cursor: pointer;
    }

    .footer__wordmark {
      font-size: clamp(44px, 13vw, 170px);
      line-height: 0.85;
      letter-spacing: -0.04em;
      color: var(--color-ink);
      user-select: none;
    }

    .footer__disclaimer {
      margin: 0;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: var(--color-ink);
      opacity: 0.8;
      line-height: 1.4;
    }
  `,
})
export class FooterComponent {
  readonly disclaimer = SITE_BRAND.footerDisclaimer;
  private readonly lenis = inject(LenisService);

  scrollTop(): void {
    this.lenis.scrollToTop();
  }
}
