import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StitchLineComponent } from '../../shared/components/stitch-line/stitch-line.component';

interface FaqItem {
  readonly cat: 'SIZING' | 'ORDERS' | 'PAYMENTS';
  readonly q: string;
  readonly a: string;
}

const FAQS: readonly FaqItem[] = [
  {
    cat: 'SIZING',
    q: 'How do I pick my US size for Offcut 01?',
    a: 'Offcut 01 runs true to US men’s sizing. If you are between sizes or have wide feet, go half a size up.',
  },
  {
    cat: 'PAYMENTS',
    q: 'What payment methods are accepted?',
    a: 'UPI / QR, Credit & Debit Cards via Razorpay, and Cash on Delivery (COD) across serviceable Indian pincodes.',
  },
  {
    cat: 'PAYMENTS',
    q: 'How does the DRIFT50 promo code work?',
    a: 'Apply DRIFT50 in the bag drawer when your subtotal is ₹2,500 or more to unlock 50% off.',
  },
  {
    cat: 'ORDERS',
    q: 'Can I cancel my order after placing it?',
    a: 'Yes. Visit /account and click Cancel Order before dispatch. Stock is restored automatically.',
  },
];

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [FormsModule, RouterLink, StitchLineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="faq-hero">
      <span class="faq-kicker display-type">HELP DESK</span>
      <h1 class="faq-title display-type">FREQUENTLY ASKED</h1>
      <input
        type="search"
        class="faq-search"
        placeholder="Search sizing, DRIFT50, Razorpay, cancellation..."
        [ngModel]="query()"
        (ngModelChange)="query.set($event)"
      />
      <div class="faq-chips">
        @for (cat of categories; track cat) {
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="activeCat() === cat"
            class="faq-chip display-type"
            [class.is-active]="activeCat() === cat"
            (click)="activeCat.set(cat)"
          >
            {{ cat }}
          </button>
        }
      </div>
    </section>

    <app-stitch-line />

    <section class="faq-body">
      @for (item of filtered(); track item.q) {
        <article class="faq-card" animate.enter="faq-enter" animate.leave="faq-leave">
          <button
            type="button"
            class="faq-card__q display-type"
            [attr.aria-expanded]="openFaqs().has(item.q)"
            (click)="toggleFaq(item.q)"
          >
            <span>{{ item.q }}</span>
            <span class="faq-card__cat">{{ item.cat }}</span>
          </button>
          @if (openFaqs().has(item.q)) {
            <p class="faq-card__a" animate.enter="accordion-enter" animate.leave="accordion-leave">
              {{ item.a }}
            </p>
          }
        </article>
      } @empty {
        <p class="faq-empty">No matching questions. Try another keyword or reach out on Contact.</p>
      }

      <div class="faq-cta">
        <span class="display-type">STILL NEED HELP?</span>
        <a routerLink="/contact" class="faq-btn display-type">SEND A POSTCARD →</a>
      </div>
    </section>
  `,
  styles: `
    .faq-hero {
      padding: clamp(36px, 6vw, 72px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .faq-kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .faq-title {
      margin: 0;
      font-size: clamp(32px, 5vw, 60px);
      line-height: 0.95;
    }

    .faq-search {
      max-width: 480px;
      padding: 12px 14px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 14px;
    }

    .faq-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .faq-chip {
      padding: 7px 12px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 11px;
      cursor: pointer;
      transition: background 180ms ease, color 180ms ease;
    }

    .faq-chip.is-active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .faq-body {
      padding: clamp(28px, 5vw, 56px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 820px;
    }

    .faq-card {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 14px 16px;
      background: var(--color-cream);
    }

    .faq-card__q {
      display: flex;
      width: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: 14px;
      text-align: left;
      cursor: pointer;
    }

    .faq-enter {
      animation: faqIn 220ms var(--ease-out-expo) both;
    }

    .faq-leave {
      animation: faqOut 150ms ease-in both;
    }

    .accordion-enter {
      animation: accordionIn 220ms var(--ease-out-expo) both;
    }

    .accordion-leave {
      animation: accordionOut 140ms ease-in both;
    }

    @keyframes faqIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes faqOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(-4px); }
    }

    @keyframes accordionIn {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes accordionOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(-3px); }
    }

    .faq-card__cat {
      font-size: 10px;
      padding: 2px 6px;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
    }

    .faq-card__a {
      margin: 10px 0 0;
      font-size: 13px;
      line-height: 1.5;
    }

    .faq-cta {
      margin-top: 20px;
      padding: 20px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--workshop-soft, #F7DFDA);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .faq-btn {
      padding: 10px 16px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-ink);
      color: var(--color-cream);
      font-size: 12px;
      text-decoration: none;
    }
  `,
})
export class FaqComponent {
  readonly categories = ['ALL', 'SIZING', 'ORDERS', 'PAYMENTS'] as const;
  readonly activeCat = signal<string>('ALL');
  readonly query = signal<string>('');
  readonly openFaqs = signal<ReadonlySet<string>>(new Set());

  readonly filtered = computed(() => {
    const cat = this.activeCat();
    const q = this.query().trim().toLowerCase();
    return FAQS.filter((item) => {
      const catMatch = cat === 'ALL' || item.cat === cat;
      const qMatch =
        !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  });

  toggleFaq(question: string): void {
    this.openFaqs.update((open) => {
      const next = new Set(open);
      if (next.has(question)) next.delete(question);
      else next.add(question);
      return next;
    });
  }
}
