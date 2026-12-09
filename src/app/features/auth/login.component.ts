import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TransitionService } from '../../core/services/transition.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="auth-page" aria-labelledby="auth-heading">
      <div class="auth-card">
        <div class="auth-card__head">
          <span class="auth-kicker">DRIFTRUN MEMBER DISPATCH</span>
          <h1 id="auth-heading" class="auth-title display-type">
            {{ mode() === 'login' ? 'Sign In.' : 'Create Account.' }}
          </h1>
          <p class="auth-sub">
            {{
              mode() === 'login'
                ? 'Access your saved bag, express Indian checkout, and MongoDB order history.'
                : 'Register once for instant UPI/Razorpay checkout and live batch tracking.'
            }}
          </p>
        </div>

        <div class="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="mode() === 'login'"
            [class.is-active]="mode() === 'login'"
            class="display-type"
            (click)="switchMode('login')"
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="mode() === 'register'"
            [class.is-active]="mode() === 'register'"
            class="display-type"
            (click)="switchMode('register')"
          >
            Register
          </button>
        </div>

        <form class="auth-form" (ngSubmit)="submit()">
          @if (mode() === 'register') {
            <label class="field" animate.enter="field-enter" animate.leave="field-leave">
              <span class="field__label display-type">FULL NAME *</span>
              <input
                type="text"
                name="name"
                [(ngModel)]="name"
                placeholder="e.g. Anirban Das"
                required
              />
            </label>

            <label class="field" animate.enter="field-enter" animate.leave="field-leave">
              <span class="field__label display-type">INDIAN MOBILE (+91) *</span>
              <input
                type="tel"
                name="phone"
                [(ngModel)]="phone"
                maxlength="10"
                placeholder="10-digit mobile number"
                required
              />
            </label>
          }

          <label class="field">
            <span class="field__label display-type">EMAIL ADDRESS *</span>
            <input
              type="email"
              name="email"
              [(ngModel)]="email"
              placeholder="you@example.com"
              required
            />
          </label>

          <label class="field">
            <span class="field__label display-type">PASSWORD *</span>
            <input
              type="password"
              name="password"
              [(ngModel)]="password"
              minlength="6"
              placeholder="Minimum 6 characters"
              required
            />
          </label>

          @if (errorMsg()) {
            <p class="auth-error" role="alert">{{ errorMsg() }}</p>
          }

          <button type="submit" class="auth-submit display-type" [disabled]="loading()">
            {{
              loading()
                ? 'Please wait...'
                : mode() === 'login'
                  ? 'Sign In to DRIFTRUN'
                  : 'Create Member Account'
            }}
          </button>
        </form>
      </div>
    </section>
  `,
  styles: `
    .auth-page {
      min-height: calc(100vh - var(--nav-height));
      background: var(--color-cream);
      color: var(--color-ink);
      padding: var(--space-10) var(--gutter-mobile);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .auth-card {
      width: min(460px, 100%);
      border: 1.5px solid var(--color-ink);
      background: var(--color-cream);
      padding: var(--space-6);
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
    }

    .auth-kicker {
      display: block;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
    }

    .auth-title {
      font-size: clamp(30px, 4vw, 42px);
      line-height: 0.96;
    }

    .auth-sub {
      font-size: 12px;
      line-height: 1.5;
      margin-top: 8px;
      opacity: 0.85;
    }

    .auth-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border: 1.5px solid var(--color-ink);
    }

    .auth-tabs button {
      padding: 10px;
      font-size: 11px;
      background: var(--color-cream);
      cursor: pointer;
      transition: background 180ms ease, color 180ms ease;
    }

    .auth-tabs button.is-active {
      background: var(--color-sky);
      font-weight: 800;
    }

    .field-enter {
      animation: fieldIn 180ms var(--ease-out-expo) both;
    }

    .field-leave {
      animation: fieldOut 130ms ease-in both;
    }

    @keyframes fieldIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes fieldOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(-4px); }
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .field__label {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.04em;
    }

    .field input {
      padding: 11px 12px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 13px;
    }

    .auth-error {
      font-size: 11px;
      font-weight: 700;
      color: #D83922;
    }

    .auth-submit {
      padding: 14px 16px;
      background: var(--color-tomato);
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 12px;
      cursor: pointer;
    }

    .auth-submit:hover:not(:disabled) {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .auth-submit:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transition = inject(TransitionService);

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal<boolean>(false);
  readonly errorMsg = signal<string>('');

  name = '';
  phone = '';
  email = '';
  password = '';

  switchMode(next: 'login' | 'register'): void {
    this.mode.set(next);
    this.errorMsg.set('');
  }

  async submit(): Promise<void> {
    this.errorMsg.set('');
    this.loading.set(true);

    try {
      this.transition.showLoading(
        this.mode() === 'register' ? 'CREATING ACCOUNT...' : 'SIGNING IN...'
      );
      if (this.mode() === 'register') {
        const cleanPhone = this.phone.replace(/\D/g, '');
        if (!this.name.trim() || cleanPhone.length !== 10) {
          this.errorMsg.set('Enter your full name and a valid 10-digit Indian phone number.');
          this.loading.set(false);
          return;
        }
        await this.auth.register({
          name: this.name.trim(),
          email: this.email.trim(),
          phone: cleanPhone,
          password: this.password,
        });
      } else {
        await this.auth.login({
          email: this.email.trim(),
          password: this.password,
        });
      }

      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/account';
      await this.router.navigateByUrl(returnUrl);
    } catch (err: unknown) {
      const detail = (err as { error?: { detail?: string } })?.error?.detail;
      this.errorMsg.set(detail || 'Authentication failed. Ensure FastAPI and MongoDB are running.');
    } finally {
      this.transition.hideLoading();
      this.loading.set(false);
    }
  }
}
