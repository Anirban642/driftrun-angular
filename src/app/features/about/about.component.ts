import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE_BRAND } from '../../data/site.data';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { StickerComponent } from '../../shared/components/sticker/sticker.component';
import { SplitTextDirective } from '../../shared/directives/split-text.directive';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [ButtonComponent, StickerComponent, SplitTextDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="about-page" aria-labelledby="about-heading">
      <section class="about-hero">
        <header class="about-hero__meta">
          <span>DRIFTRUN STUDIO / PORTLAND, OR</span>
          <span>FOUNDED FOR UNSCHEDULED HOURS</span>
        </header>

        <div class="about-hero__main">
          <h1 id="about-heading" class="about-hero__title display-type" appSplitText [revealDelayMs]="40">
            MADE FOR<br />THE HOURS<br />BETWEEN.
          </h1>
          <app-sticker text="SMALL BATCH RUNS" />
        </div>
      </section>

      <section class="about-grid">
        <div class="about-col">
          <span class="about-kicker">01 / PHILOSOPHY</span>
          <h2 class="about-heading display-type">NO HYPE DROPS. JUST GOOD SHOES.</h2>
          <p class="about-copy">
            DRIFTRUN builds everyday runners from deadstock suede, open-cell breathable mesh, and high-abrasion gum rubber. Every batch is numbered, priced honestly, and built to look better after six months of pavement.
          </p>
        </div>

        <div class="about-col">
          <span class="about-kicker">02 / CONSTRUCTION</span>
          <h2 class="about-heading display-type">310 GRAMS OF BALANCED CUSHION.</h2>
          <p class="about-copy">
            An 8mm heel-to-toe drop pairs dual-density EVA foam with a wide forefoot last—giving you all-day stability whether you are walking across town or standing through a late studio session.
          </p>
        </div>

        <div class="about-col">
          <span class="about-kicker">03 / EDITION 01</span>
          <h2 class="about-heading display-type">THREE COLORWAYS. ZERO FILLER.</h2>
          <p class="about-copy">
            Offcut 01 launches in Tomato / Chalk, Cobalt / Putty, and Moss / Bone. Once a batch sells through, the pattern moves forward.
          </p>
          <div class="about-cta">
            <app-button size="sm" routerLink="/drop">Explore The Drop</app-button>
          </div>
        </div>
      </section>
    </article>
  `,
  styles: `
    .about-page {
      background: var(--color-cream);
      color: var(--color-ink);
    }

    .about-hero {
      background: var(--color-sky);
      border-bottom: 1px solid var(--color-ink);
      padding: var(--space-4) var(--gutter-mobile) var(--space-12);
    }

    @media (min-width: 810px) {
      .about-hero {
        padding: var(--space-4) var(--gutter-tablet) var(--space-16);
      }
    }

    @media (min-width: 1440px) {
      .about-hero {
        padding: var(--space-4) var(--gutter-desktop) var(--space-16);
      }
    }

    .about-hero__meta {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--space-2);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
      margin-bottom: var(--space-8);
    }

    .about-hero__main {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-4);
    }

    @media (min-width: 810px) {
      .about-hero__main {
        flex-direction: row;
        justify-content: space-between;
        align-items: flex-end;
      }
    }

    .about-hero__title {
      font-size: clamp(38px, 6.2vw, 84px);
      line-height: 0.94;
      letter-spacing: -0.025em;
    }

    .about-grid {
      display: grid;
      grid-template-columns: 1fr;
    }

    @media (min-width: 900px) {
      .about-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .about-col {
      padding: var(--space-8) var(--gutter-mobile);
      border-bottom: 1px solid var(--color-ink);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    @media (min-width: 900px) {
      .about-col {
        padding: var(--space-12) var(--gutter-tablet);
        border-bottom: 0;
        border-right: 1px solid var(--color-ink);
      }

      .about-col:last-child {
        border-right: 0;
      }
    }

    .about-kicker {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .about-heading {
      font-size: clamp(20px, 2.2vw, 28px);
      line-height: 1.02;
    }

    .about-copy {
      font-size: 13px;
      line-height: 1.55;
      opacity: 0.9;
    }

    .about-cta {
      margin-top: auto;
      padding-top: var(--space-4);
    }
  `,
})
export class AboutComponent {
  readonly brand = SITE_BRAND;
}
