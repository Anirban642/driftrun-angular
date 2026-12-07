import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { StickerComponent } from '../../shared/components/sticker/sticker.component';

interface FaqItem {
  readonly q: string;
  readonly a: string;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [ButtonComponent, StickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="faq-page" aria-labelledby="faq-heading">
      <!-- Header -->
      <header class="faq-hero">
        <div class="container">
          <div class="faq-hero__meta">
            <span>SUPPORT &amp; POLICIES</span>
            <span>ALL-INDIA DISPATCH &bull; 15-DAY RETURNS</span>
          </div>
          <div class="faq-hero__row">
            <h1 id="faq-heading" class="faq-hero__title display-type">FAQ &amp;<br />DELIVERY.</h1>
            <app-sticker text="PAN-INDIA SHIPPING" />
          </div>
        </div>
      </header>

      <!-- All-India Delivery, Return & Refund Policy Grid -->
      <section class="policy-section" aria-labelledby="policy-heading">
        <div class="container">
          <div class="policy-section__head">
            <span class="kicker">SHIPPING, RETURNS &amp; REFUNDS</span>
            <h2 id="policy-heading" class="section-title display-type">ALL-INDIA DELIVERY &amp; RETURN POLICY.</h2>
          </div>

          <div class="policy-grid">
            <div class="policy-card">
              <span class="policy-card__num display-type">01</span>
              <h3 class="policy-card__title">All-India Free Express Shipping</h3>
              <p class="policy-card__copy">
                Complimentary tracked courier delivery across 26,000+ Indian PIN codes via BlueDart and Delhivery. Metro cities (Bengaluru, Mumbai, Delhi NCR, Kolkata, Chennai, Hyderabad, Pune) arrive in <strong>2&ndash;3 business days</strong>; rest of India in <strong>4&ndash;6 business days</strong>.
              </p>
            </div>

            <div class="policy-card">
              <span class="policy-card__num display-type">02</span>
              <h3 class="policy-card__title">15-Day Doorstep Exchange &amp; Return</h3>
              <p class="policy-card__copy">
                Wrong size? Request a free doorstep pickup within <strong>15 days</strong> of delivery. Pairs must be unworn outdoors, with original box, tissue wrap, and extra laces intact.
              </p>
            </div>

            <div class="policy-card">
              <span class="policy-card__num display-type">03</span>
              <h3 class="policy-card__title">48-Hour Instant Refund Guarantee</h3>
              <p class="policy-card__copy">
                Once our courier scans your return pickup, refunds are processed within <strong>48 hours</strong> directly to your original UPI ID, credit/debit card, or net-banking account with zero restocking deductions.
              </p>
            </div>

            <div class="policy-card">
              <span class="policy-card__num display-type">04</span>
              <h3 class="policy-card__title">Cash on Delivery &amp; GST Invoice</h3>
              <p class="policy-card__copy">
                UPI, Cards, NetBanking, and Cash on Delivery (COD) are supported across India. Every order ships with a GST-compliant tax invoice and 6-month sole &amp; stitching warranty.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ Accordion -->
      <section class="faq-section" aria-labelledby="questions-heading">
        <div class="container">
          <div class="faq-section__head">
            <div>
              <span class="kicker">COMMON QUESTIONS</span>
              <h2 id="questions-heading" class="section-title display-type">FREQUENTLY ASKED.</h2>
            </div>
            <app-button size="sm" routerLink="/contact">Ask the studio</app-button>
          </div>

          <div class="faq-list">
            @for (item of faqs; track item.q; let i = $index) {
              <div class="faq-item">
                <button
                  type="button"
                  class="faq-item__btn"
                  [attr.aria-expanded]="openIndex() === i"
                  (click)="toggle(i)"
                >
                  <span>{{ item.q }}</span>
                  <span class="faq-item__icon display-type">{{ openIndex() === i ? '−' : '+' }}</span>
                </button>
                @if (openIndex() === i) {
                  <p class="faq-item__ans">{{ item.a }}</p>
                }
              </div>
            }
          </div>
        </div>
      </section>
    </article>
  `,
  styles: `
    .faq-page {
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .container {
      width: 100%;
      max-width: 1440px;
      margin: 0 auto;
      padding-left: var(--gutter-mobile);
      padding-right: var(--gutter-mobile);
    }

    @media (min-width: 810px) {
      .container {
        padding-left: var(--gutter-tablet);
        padding-right: var(--gutter-tablet);
      }
    }

    @media (min-width: 1440px) {
      .container {
        padding-left: var(--gutter-desktop);
        padding-right: var(--gutter-desktop);
      }
    }

    .faq-hero {
      background: var(--color-sky);
      border-bottom: 1px solid var(--color-ink);
      padding-top: var(--space-8);
      padding-bottom: var(--space-12);
    }

    @media (min-width: 1440px) {
      .faq-hero {
        padding-top: var(--space-10);
        padding-bottom: var(--space-16);
      }
    }

    .faq-hero__meta {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--space-2);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      margin-bottom: var(--space-6);
    }

    .faq-hero__row {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-4);
    }

    @media (min-width: 810px) {
      .faq-hero__row {
        flex-direction: row;
        justify-content: space-between;
        align-items: flex-end;
      }
    }

    .faq-hero__title {
      font-size: clamp(38px, 6vw, 82px);
      line-height: 0.94;
      letter-spacing: -0.025em;
    }

    .kicker {
      display: block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      margin-bottom: 6px;
    }

    .section-title {
      font-size: clamp(24px, 3.2vw, 42px);
      line-height: 0.98;
    }

    /* All-India Policy Section */
    .policy-section {
      padding-top: var(--space-12);
      padding-bottom: var(--space-12);
      border-bottom: 1px solid var(--color-ink);
    }

    @media (min-width: 1440px) {
      .policy-section {
        padding-top: var(--space-16);
        padding-bottom: var(--space-16);
      }
    }

    .policy-section__head {
      margin-bottom: var(--space-8);
    }

    .policy-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-5);
    }

    @media (min-width: 810px) {
      .policy-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (min-width: 1440px) {
      .policy-grid {
        grid-template-columns: repeat(4, 1fr);
      }
    }

    .policy-card {
      border: 1px solid var(--color-ink);
      padding: var(--space-6);
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .policy-card__num {
      font-size: 12px;
      color: var(--color-tomato-deep);
    }

    .policy-card__title {
      font-size: 16px;
      font-weight: 700;
      line-height: 1.25;
    }

    .policy-card__copy {
      font-size: 13px;
      line-height: 1.6;
      opacity: 0.92;
    }

    /* FAQ Accordion */
    .faq-section {
      padding-top: var(--space-12);
      padding-bottom: var(--space-16);
    }

    @media (min-width: 1440px) {
      .faq-section {
        padding-top: var(--space-16);
        padding-bottom: var(--space-16);
      }
    }

    .faq-section__head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: var(--space-4);
      margin-bottom: var(--space-8);
    }

    .faq-list {
      border-top: 1px solid var(--color-ink);
    }

    .faq-item {
      border-bottom: 1px solid var(--color-ink);
    }

    .faq-item__btn {
      width: 100%;
      padding: 20px 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-4);
      font-size: 15px;
      font-weight: 700;
      text-align: left;
      transition: background var(--dur-fast) ease, color var(--dur-fast) ease;
    }

    .faq-item__btn:hover {
      background: rgba(28, 27, 26, 0.04);
      color: var(--color-tomato-deep);
    }

    .faq-item__icon {
      font-size: 16px;
      flex-shrink: 0;
    }

    .faq-item__ans {
      padding: 0 8px 22px;
      font-size: 14px;
      line-height: 1.65;
      max-width: 72ch;
      opacity: 0.92;
    }
  `,
})
export class FaqComponent {
  readonly openIndex = signal<number | null>(0);

  readonly faqs: readonly FaqItem[] = [
    {
      q: 'How does Offcut 01 fit compared to standard sneaker sizing?',
      a: 'Offcut 01 runs true to standard US/UK sneaker length with a slightly roomier forefoot last. If you are between sizes or prefer thick studio socks, choose half a size up.',
    },
    {
      q: 'How long does delivery take across India?',
      a: 'Orders dispatch within 24 hours. Metro cities receive parcels in 2–3 business days, while Tier-2 and Tier-3 PIN codes across India are delivered in 4–6 business days with live SMS & WhatsApp tracking.',
    },
    {
      q: 'How do I initiate a size exchange or full refund?',
      a: 'Open Contact or reply to your order email within 15 days of delivery with your order ID. Our courier picks up the pair from your doorstep at zero cost, and exchanges ship immediately or refunds settle within 48 hours.',
    },
    {
      q: 'How should I clean the suede and open-cell mesh panels?',
      a: 'Use a dry soft-bristle suede brush on the mudguard and heel counter after dusty walks. For the breathable chalk mesh, dab gently with cold water and mild soap—avoid machine washing or direct heat drying.',
    },
    {
      q: 'Are there extra laces included in the box?',
      a: 'Yes. Every pair of Offcut 01 comes laced in Chalk flat woven cotton laces plus a second tonal pair inside the box.',
    },
  ];

  toggle(index: number): void {
    this.openIndex.update((cur) => (cur === index ? null : index));
  }
}
