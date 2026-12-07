import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="contact-page" aria-labelledby="contact-heading">
      <div class="contact-grid">
        <div class="contact-info">
          <span class="contact-kicker">STUDIO DESK &bull; PORTLAND, OR</span>
          <h1 id="contact-heading" class="contact-title display-type">SAY<br />HELLO.</h1>
          <p class="contact-copy">
            Questions about sizing, wholesale stockists, or Edition 01 dispatch times? Send a note straight to the studio floor.
          </p>

          <dl class="contact-meta">
            <div>
              <dt>ORDERS &amp; SIZING</dt>
              <dd>support&#64;driftrun.studio</dd>
            </div>
            <div>
              <dt>PRESS &amp; STOCKISTS</dt>
              <dd>studio&#64;driftrun.studio</dd>
            </div>
            <div>
              <dt>HOURS</dt>
              <dd>Mon&ndash;Fri, 09:00&ndash;18:00 PT</dd>
            </div>
          </dl>
        </div>

        <div class="contact-form-wrap">
          @if (submitted()) {
            <div class="contact-confirm" role="status">
              <span class="contact-badge display-type">MESSAGE LOGGED</span>
              <h2 class="contact-confirm__title display-type">WE GOT YOUR NOTE, {{ name().toUpperCase() }}.</h2>
              <p class="contact-copy">
                Our studio team replies within one business day to {{ email() }}.
              </p>
              <app-button size="sm" (pressed)="resetForm()">Send another note</app-button>
            </div>
          } @else {
            <form class="contact-form" (submit)="onSubmit($event)" novalidate>
              <div class="field">
                <label for="c-name">NAME</label>
                <input
                  id="c-name"
                  type="text"
                  [value]="name()"
                  (input)="name.set(asValue($event))"
                  placeholder="Alex Rivera"
                  required
                />
              </div>

              <div class="field">
                <label for="c-email">EMAIL</label>
                <input
                  id="c-email"
                  type="email"
                  [value]="email()"
                  (input)="email.set(asValue($event))"
                  placeholder="alex@example.com"
                  required
                />
              </div>

              <div class="field">
                <label for="c-topic">TOPIC</label>
                <select id="c-topic" [value]="topic()" (change)="topic.set(asValue($event))">
                  <option value="Sizing & Fit">Sizing &amp; Fit</option>
                  <option value="Order Status">Order Status</option>
                  <option value="Stockists & Press">Stockists &amp; Press</option>
                </select>
              </div>

              <div class="field">
                <label for="c-msg">MESSAGE</label>
                <textarea
                  id="c-msg"
                  rows="4"
                  [value]="message()"
                  (input)="message.set(asValue($event))"
                  placeholder="Tell us what you need..."
                  required
                ></textarea>
              </div>

              @if (errorMsg()) {
                <p class="form-error" role="alert">{{ errorMsg() }}</p>
              }

              <button type="submit" class="submit-btn display-type">SEND MESSAGE</button>
            </form>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .contact-page {
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .contact-grid {
      display: grid;
      grid-template-columns: 1fr;
    }

    @media (min-width: 960px) {
      .contact-grid {
        grid-template-columns: 1fr 1.15fr;
      }
    }

    .contact-info {
      background: var(--color-tomato);
      padding: var(--space-8) var(--gutter-mobile);
      border-bottom: 1px solid var(--color-ink);
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    @media (min-width: 960px) {
      .contact-info {
        padding: var(--space-12) var(--gutter-tablet);
        border-bottom: 0;
        border-right: 1px solid var(--color-ink);
      }
    }

    .contact-kicker {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .contact-title {
      font-size: clamp(42px, 5.5vw, 76px);
      line-height: 0.94;
    }

    .contact-copy {
      font-size: 13px;
      line-height: 1.5;
      max-width: 42ch;
    }

    .contact-meta {
      margin-top: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding-top: var(--space-4);
      border-top: 1px solid rgba(28, 27, 26, 0.35);
    }

    .contact-meta dt {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.05em;
    }

    .contact-meta dd {
      font-size: 13px;
      font-weight: 600;
    }

    .contact-form-wrap {
      padding: var(--space-8) var(--gutter-mobile);
    }

    @media (min-width: 960px) {
      .contact-form-wrap {
        padding: var(--space-12) var(--gutter-desktop);
      }
    }

    .contact-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      max-width: 520px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .field label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .field input,
    .field select,
    .field textarea {
      width: 100%;
      padding: 10px 12px;
      background: transparent;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-family: var(--font-body);
      font-size: 13px;
      color: var(--color-ink);
    }

    .field input:focus,
    .field select:focus,
    .field textarea:focus {
      outline: 2px solid var(--color-ink);
      outline-offset: 1px;
    }

    .form-error {
      font-size: 12px;
      font-weight: 600;
      color: var(--color-tomato-deep);
    }

    .submit-btn {
      align-self: flex-start;
      padding: 12px 22px;
      background: var(--color-ink);
      color: var(--color-cream);
      border-radius: var(--radius-sm);
      font-size: 12px;
      letter-spacing: 0.02em;
    }

    .submit-btn:hover {
      background: var(--color-tomato-deep);
    }

    .contact-confirm {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-6) 0;
    }

    .contact-badge {
      background: var(--color-sky);
      border: 1px solid var(--color-ink);
      padding: 5px 10px;
      font-size: 10px;
    }

    .contact-confirm__title {
      font-size: clamp(24px, 3vw, 36px);
      line-height: 1;
    }
  `,
})
export class ContactComponent {
  readonly name = signal<string>('');
  readonly email = signal<string>('');
  readonly topic = signal<string>('Sizing & Fit');
  readonly message = signal<string>('');
  readonly errorMsg = signal<string>('');
  readonly submitted = signal<boolean>(false);

  asValue(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (!this.name().trim() || !this.email().includes('@') || !this.message().trim()) {
      this.errorMsg.set('Please enter your name, a valid email address, and a message.');
      return;
    }
    this.errorMsg.set('');
    this.submitted.set(true);
  }

  resetForm(): void {
    this.name.set('');
    this.email.set('');
    this.message.set('');
    this.submitted.set(false);
  }
}
