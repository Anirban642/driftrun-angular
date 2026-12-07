import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-terms',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="legal-page" aria-labelledby="terms-heading">
      <header class="legal-head">
        <span class="legal-kicker">UPDATED NOVEMBER 2026</span>
        <h1 id="terms-heading" class="legal-title display-type">TERMS OF USE.</h1>
      </header>

      <div class="legal-body">
        <section>
          <h2>1. Prototype Storefront</h2>
          <p>
            DRIFTRUN is a design and engineering showcase. Product pricing, specifications, and checkout flows are provided for interactive demonstration purposes.
          </p>
        </section>

        <section>
          <h2>2. Sizing &amp; Returns</h2>
          <p>
            Unworn pairs in original packaging may be exchanged within 30 days of delivery for another size or colorway subject to batch availability.
          </p>
        </section>

        <section>
          <h2>3. Intellectual Property</h2>
          <p>
            All DRIFTRUN wordmarks, footwear industrial designs, typography layouts, and visual assets belong to DRIFTRUN Studio.
          </p>
        </section>
      </div>
    </article>
  `,
  styles: `
    .legal-page {
      background: var(--color-cream);
      color: var(--color-ink);
      padding: var(--space-8) var(--gutter-mobile) var(--space-16);
    }

    @media (min-width: 810px) {
      .legal-page {
        padding: var(--space-12) var(--gutter-tablet) var(--space-16);
      }
    }

    @media (min-width: 1440px) {
      .legal-page {
        padding: var(--space-12) var(--gutter-desktop) var(--space-16);
      }
    }

    .legal-head {
      padding-bottom: var(--space-6);
      border-bottom: 1px solid var(--color-ink);
      margin-bottom: var(--space-8);
    }

    .legal-kicker {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .legal-title {
      font-size: clamp(32px, 4.5vw, 60px);
      line-height: 0.95;
      margin-top: 6px;
    }

    .legal-body {
      max-width: 64ch;
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .legal-body h2 {
      font-size: 15px;
      font-weight: 700;
      margin-bottom: 6px;
    }

    .legal-body p {
      font-size: 13px;
      line-height: 1.6;
      opacity: 0.9;
    }
  `,
})
export class TermsComponent {}
