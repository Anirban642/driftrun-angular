import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StitchLineComponent } from '../../shared/components/stitch-line/stitch-line.component';

const REASONS = ['Order & Dispatch', 'Sizing Help', 'Payment / Refund', 'Studio Inquiry'];

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule, RouterLink, StitchLineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="contact-hero">
      <span class="contact-kicker display-type">STUDIO DESK</span>
      <h1 class="contact-title display-type">SEND A POSTCARD</h1>
      <p class="contact-sub">
        Pick a topic below and open your mail client directly — no bots, no fake ticket queues.
      </p>
    </section>

    <app-stitch-line />

    <section class="contact-grid">
      <div class="postcard">
        <div class="postcard__head">
          <span class="display-type">TO: DRIFTRUN STUDIO</span>
          <span class="postcard__stamp display-type">AIR MAIL</span>
        </div>

        <div class="reason-row">
          @for (r of reasons; track r) {
            <button
              type="button"
              class="reason-pill display-type"
              [class.is-active]="reason() === r"
              (click)="reason.set(r)"
            >
              {{ r }}
            </button>
          }
        </div>

        <textarea
          class="postcard__msg"
          rows="4"
          placeholder="Write your note (include Order ID like DR-01-XXXX if applicable)..."
          [(ngModel)]="message"
        ></textarea>

        <a [href]="mailtoHref()" class="postcard__send display-type">
          OPEN IN MAIL APP →
        </a>
      </div>

      <aside class="contact-side">
        <div class="side-box">
          <h2 class="display-type">QUICK SHORTCUTS</h2>
          <a routerLink="/account" class="side-link">Track or Cancel Order (/account) →</a>
          <a routerLink="/faq" class="side-link">Read Sizing &amp; Payment FAQ →</a>
        </div>
      </aside>
    </section>
  `,
  styles: `
    .contact-hero {
      padding: clamp(36px, 6vw, 72px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
    }

    .contact-kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .contact-title {
      margin: 6px 0 10px;
      font-size: clamp(32px, 5vw, 60px);
      line-height: 0.95;
    }

    .contact-sub {
      margin: 0;
      font-size: 14px;
      max-width: 44ch;
    }

    .contact-grid {
      padding: clamp(28px, 5vw, 56px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
    }

    @media (min-width: 860px) {
      .contact-grid {
        grid-template-columns: 1.4fr 0.8fr;
      }
    }

    .postcard {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 20px;
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .postcard__head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
    }

    .postcard__stamp {
      padding: 4px 8px;
      border: 1.5px dashed var(--workshop-accent, var(--color-tomato));
      color: var(--workshop-accent, var(--color-tomato));
      font-size: 10px;
    }

    .reason-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .reason-pill {
      padding: 7px 10px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 11px;
      cursor: pointer;
    }

    .reason-pill.is-active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .postcard__msg {
      width: 100%;
      padding: 12px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-family: inherit;
      font-size: 13px;
      resize: vertical;
    }

    .postcard__send {
      align-self: flex-start;
      padding: 12px 20px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--workshop-accent, var(--color-tomato));
      color: var(--color-cream);
      font-size: 12px;
      text-decoration: none;
    }

    .side-box {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 20px;
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .side-box h2 {
      margin: 0 0 4px;
      font-size: 16px;
    }

    .side-link {
      font-size: 13px;
      color: var(--color-ink);
      text-decoration: underline;
    }
  `,
})
export class ContactComponent {
  readonly reasons = REASONS;
  readonly reason = signal(REASONS[0]);
  message = '';

  mailtoHref(): string {
    const subject = encodeURIComponent(`[DRIFTRUN] ${this.reason()}`);
    const body = encodeURIComponent(this.message.trim());
    return `mailto:hello@driftrun.in?subject=${subject}&body=${body}`;
  }
}
