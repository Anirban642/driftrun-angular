import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { StickerComponent } from '../../shared/components/sticker/sticker.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [ButtonComponent, StickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="nf-page" aria-labelledby="nf-heading">
      <app-sticker text="404 / WRONG TURN" />
      <h1 id="nf-heading" class="nf-title display-type">OFF THE<br />MAP.</h1>
      <p class="nf-copy">
        That page wandered off schedule. Head back to the main drop or inspect Offcut 01.
      </p>
      <div class="nf-actions">
        <app-button variant="solid" routerLink="/">Back to Home</app-button>
        <app-button routerLink="/product/offcut-01">Meet Offcut 01</app-button>
      </div>
    </section>
  `,
  styles: `
    .nf-page {
      flex: 1;
      background: var(--color-tomato);
      color: var(--color-ink);
      padding: var(--space-12) var(--gutter-mobile);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: var(--space-4);
    }

    @media (min-width: 810px) {
      .nf-page {
        padding: var(--space-16) var(--gutter-tablet);
      }
    }

    @media (min-width: 1440px) {
      .nf-page {
        padding: var(--space-16) var(--gutter-desktop);
      }
    }

    .nf-title {
      font-size: clamp(48px, 8vw, 108px);
      line-height: 0.92;
      letter-spacing: -0.025em;
    }

    .nf-copy {
      font-size: 13px;
      font-weight: 500;
      max-width: 40ch;
    }

    .nf-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-3);
      margin-top: var(--space-2);
    }
  `,
})
export class NotFoundComponent {}
