import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE_BRAND } from '../../../data/site.data';

@Component({
  selector: 'app-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<footer class="footer-strip"><p class="footer-strip__text">{{ disclaimer }}</p></footer>`,
  styles: `
    .footer-strip { width: 100%; background: var(--color-cream); padding: var(--space-4) var(--gutter-mobile); }
    @media (min-width: 810px) { .footer-strip { padding: var(--space-4) var(--gutter-tablet); } }
    @media (min-width: 1440px) { .footer-strip { padding: var(--space-4) var(--gutter-desktop); } }
    .footer-strip__text { font-size: 10px; font-weight: 600; letter-spacing: 0.03em; text-transform: uppercase; color: var(--color-ink); opacity: 0.85; line-height: 1.4; }
  `,
})
export class FooterComponent { readonly disclaimer = SITE_BRAND.footerDisclaimer; }
