import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OFFCUT_01 } from '../../../data/products.data';
import { ShoeAngleViewerComponent } from '../../../shared/components/shoe-angle-viewer/shoe-angle-viewer.component';
import { BlurRevealDirective } from '../../../shared/directives/blur-reveal.directive';
import { ShoeFlyInDirective } from '../../../shared/directives/shoe-fly-in.directive';

const HOTSPOTS = [
  { id: 'upper', label: '01 · UPPER', detail: OFFCUT_01.specs[0].content, x: 34, y: 42 },
  { id: 'midsole', label: '02 · MIDSOLE', detail: OFFCUT_01.specs[1].content, x: 48, y: 64 },
  { id: 'outsole', label: '03 · OUTSOLE', detail: OFFCUT_01.specs[2].content, x: 38, y: 77 },
];

const LOOKBOOK_FRAMES = [
  { tag: 'FRAME 01', title: 'TOMATO / CHALK', hex: '#D83922', bg: '#F7DFDA' },
  { tag: 'FRAME 02', title: 'COBALT / PUTTY', hex: '#1B50C2', bg: '#DCE6FA' },
  { tag: 'FRAME 03', title: 'MOSS / BONE', hex: '#546136', bg: '#E5EAD9' },
  { tag: 'FRAME 04', title: 'STUDIO EDITION 01', hex: '#1C1B1A', bg: '#FAF6EE' },
];

@Component({
  selector: 'app-home-anatomy',
  standalone: true,
  imports: [ShoeAngleViewerComponent, ShoeFlyInDirective, BlurRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="anatomy" aria-labelledby="anatomy-heading" data-reveal="scale-in">
      <div class="anatomy__head">
        <span class="anatomy__kicker display-type">CUTTING TABLE ANATOMY</span>
        <h2 id="anatomy-heading" class="anatomy__title display-type">INSPECT THE BUILD</h2>
      </div>

      <div class="anatomy__board">
        <div class="anatomy__canvas" appShoeFlyIn variant="bounce">
          <app-shoe-angle-viewer
            [imageUrl]="product.colorways[0].imageUrl"
            [angleImages]="product.colorways[0].angleImages ?? []"
            [alt]="product.name"
            [upperHex]="product.colorways[0].upperHex"
            [accentHex]="product.colorways[0].accentHex"
            [soleHex]="product.colorways[0].soleHex"
          />
          @for (hs of hotspots; track hs.id) {
            <button
              type="button"
              class="hotspot-pin display-type"
              [class.is-active]="activeSpot().id === hs.id"
              [style.left.%]="hs.x"
              [style.top.%]="hs.y"
              (click)="activeSpot.set(hs)"
              [attr.aria-label]="hs.label"
            >
              +
            </button>
          }
        </div>

        <div class="anatomy__readout" appBlurReveal>
          <span class="anatomy__spot-label display-type">{{ activeSpot().label }}</span>
          <p class="anatomy__spot-detail">{{ activeSpot().detail }}</p>
          <div class="anatomy__pills">
            @for (hs of hotspots; track hs.id) {
              <button
                type="button"
                class="spot-pill display-type"
                [class.is-active]="activeSpot().id === hs.id"
                (click)="activeSpot.set(hs)"
              >
                {{ hs.label }}
              </button>
            }
          </div>
        </div>
      </div>
    </section>

    <section class="lookbook" aria-labelledby="lookbook-heading" data-reveal-stagger="0.1">
      <div class="lookbook__head">
        <span class="anatomy__kicker display-type">LOOKBOOK RAIL</span>
        <h2 id="lookbook-heading" class="anatomy__title display-type">BUILT FOR LOOSE PLANS</h2>
      </div>
      <div class="lookbook__rail" data-cursor="DRAG">
        @for (frame of frames; track frame.tag) {
          <article class="look-card" data-reveal-item [style.background-color]="frame.bg">
            <span class="look-card__tag display-type">{{ frame.tag }}</span>
            <div class="look-card__block" [style.background-color]="frame.hex"></div>
            <h3 class="look-card__title display-type">{{ frame.title }}</h3>
          </article>
        }
      </div>
    </section>
  `,
  styles: `
    .anatomy,
    .lookbook {
      padding: clamp(40px, 6vw, 80px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
    }

    .anatomy__head,
    .lookbook__head {
      margin-bottom: 24px;
    }

    .anatomy__kicker {
      font-size: 11px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .anatomy__title {
      margin: 6px 0 0;
      font-size: clamp(28px, 4.5vw, 52px);
      line-height: 0.96;
    }

    .anatomy__board {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 24px;
      align-items: center;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: clamp(16px, 3vw, 32px);
      background: var(--color-cream);
    }

    @media (min-width: 860px) {
      .anatomy__board {
        grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      }
    }

    .anatomy__canvas {
      position: relative;
      display: flex;
      justify-content: center;
      width: 100%;
      min-width: 0;
    }

    .hotspot-pin {
      position: absolute;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1.5px solid var(--color-ink);
      background: var(--color-cream);
      color: var(--color-ink);
      font-size: 16px;
      line-height: 1;
      cursor: pointer;
      transform: translate(-50%, -50%);
    }

    .hotspot-pin.is-active {
      background: var(--workshop-accent, var(--color-tomato));
      color: var(--color-cream);
    }

    .anatomy__readout {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .anatomy__spot-label {
      font-size: 18px;
      color: var(--color-ink);
    }

    .anatomy__spot-detail {
      margin: 0;
      font-size: 14px;
      line-height: 1.5;
    }

    .anatomy__pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .spot-pill {
      padding: 6px 10px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 11px;
      cursor: pointer;
    }

    .spot-pill.is-active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .lookbook__rail {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(250px, 320px);
      gap: 16px;
      overflow-x: auto;
      padding-bottom: 8px;
      scroll-snap-type: x mandatory;
    }

    .look-card {
      scroll-snap-align: start;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-height: 260px;
      justify-content: space-between;
    }

    .look-card__tag {
      font-size: 11px;
      letter-spacing: 0.08em;
    }

    .look-card__block {
      height: 120px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
    }

    .look-card__title {
      margin: 0;
      font-size: 18px;
    }
  `,
})
export class HomeAnatomyComponent {
  readonly product = OFFCUT_01;
  readonly hotspots = HOTSPOTS;
  readonly frames = LOOKBOOK_FRAMES;
  readonly activeSpot = signal(HOTSPOTS[0]);
}
