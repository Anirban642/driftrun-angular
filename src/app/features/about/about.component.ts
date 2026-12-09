import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StitchLineComponent } from '../../shared/components/stitch-line/stitch-line.component';

const PRINCIPLES = [
  { num: '01', title: 'SMALL BATCHES', copy: 'Every colorway is cut in numbered runs to avoid deadstock.' },
  { num: '02', title: 'HONEST MATERIALS', copy: '12oz duck canvas, suede toe caps, and vulcanized chalk foxing.' },
  { num: '03', title: 'TRANSPARENT PRICING', copy: '₹1,799 direct-to-consumer with zero inflated markups.' },
];

const SWATCHES = [
  { name: 'TOMATO / CHALK', hex: '#D83922' },
  { name: 'COBALT / PUTTY', hex: '#1B50C2' },
  { name: 'MOSS / BONE', hex: '#546136' },
  { name: 'RAW CREAM', hex: '#F4EFE6' },
];

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, StitchLineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="about-hero">
      <span class="about-kicker display-type">THE OFFCUT WORKSHOP</span>
      <h1 class="about-title display-type">GOOD SHOES FOR LOOSE PLANS.</h1>
      <p class="about-sub">
        DRIFTRUN is an independent Indian D2C sneaker studio. We build everyday vulcanized silhouettes from studio offcuts.
      </p>
    </section>

    <app-stitch-line />

    <section class="about-sec">
      <h2 class="about-sec__title display-type">WORKSHOP PRINCIPLES</h2>
      <div class="about-grid">
        @for (p of principles; track p.num) {
          <article class="about-card">
            <span class="about-kicker display-type">{{ p.num }}</span>
            <h3 class="display-type">{{ p.title }}</h3>
            <p>{{ p.copy }}</p>
          </article>
        }
      </div>
    </section>

    <app-stitch-line />

    <section class="about-sec">
      <h2 class="about-sec__title display-type">MATERIAL SWATCH BOARD</h2>
      <div class="swatch-board">
        @for (s of swatches; track s.name) {
          <div class="swatch-tile">
            <div class="swatch-tile__color" [style.background-color]="s.hex"></div>
            <span class="display-type">{{ s.name }}</span>
          </div>
        }
      </div>
    </section>

    <section class="about-cta">
      <h2 class="display-type">SEE EDITION 01</h2>
      <a routerLink="/product/offcut-01" class="about-btn display-type">SHOP OFFCUT 01 →</a>
    </section>
  `,
  styles: `
    .about-hero {
      padding: clamp(44px, 7vw, 88px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
    }

    .about-kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .about-title {
      margin: 8px 0 12px;
      font-size: clamp(32px, 6vw, 72px);
      line-height: 0.94;
      max-width: 16ch;
    }

    .about-sub {
      margin: 0;
      font-size: 15px;
      max-width: 48ch;
      line-height: 1.5;
    }

    .about-sec {
      padding: clamp(36px, 5vw, 64px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
    }

    .about-sec__title {
      margin: 0 0 20px;
      font-size: clamp(24px, 4vw, 40px);
    }

    .about-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 16px;
    }

    .about-card {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 20px;
      background: var(--color-cream);
    }

    .about-card h3 {
      margin: 8px 0;
      font-size: 18px;
    }

    .about-card p {
      margin: 0;
      font-size: 13px;
      line-height: 1.5;
    }

    .swatch-board {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 14px;
    }

    .swatch-tile {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 12px;
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 12px;
    }

    .swatch-tile__color {
      height: 80px;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
    }

    .about-cta {
      padding: clamp(44px, 6vw, 72px) 16px;
      background: var(--color-ink);
      color: var(--color-cream);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .about-btn {
      padding: 12px 22px;
      border: 1.5px solid var(--color-cream);
      border-radius: var(--radius-sm);
      background: var(--workshop-accent, var(--color-tomato));
      color: var(--color-cream);
      font-size: 12px;
      text-decoration: none;
    }
  `,
})
export class AboutComponent {
  readonly principles = PRINCIPLES;
  readonly swatches = SWATCHES;
}
