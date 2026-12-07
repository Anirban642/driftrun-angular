import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-privacy',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="legal-page" aria-labelledby="privacy-heading">
      <header class="legal-head">
        <span class="legal-kicker">UPDATED NOVEMBER 2026</span>
        <h1 id="privacy-heading" class="legal-title display-type">PRIVACY POLICY.</h1>
      </header>

      <div class="legal-body">
        <section>
          <h2>1. Information We Collect</h2>
          <p>
            When you browse DRIFTRUN or place a reservation, we collect only the details necessary to fulfill your request—such as your name, shipping address, email, and selected shoe size.
          </p>
        </section>

        <section>
          <h2>2. How We Use Your Data</h2>
          <p>
            Your information is used strictly to process orders, provide sizing support, and send dispatch updates. We never sell or rent customer data to third-party brokers.
          </p>
        </section>

        <section>
          <h2>3. Local Storage &amp; Preferences</h2>
          <p>
            This storefront uses lightweight browser state to remember your bag items during your session. You may clear browser data at any time.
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
export class PrivacyComponent {}
