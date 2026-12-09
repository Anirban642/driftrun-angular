import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionService } from '../../../core/services/motion.service';
import { OFFCUT_01 } from '../../../data/products.data';
import { ShoeAngleViewerComponent } from '../shoe-angle-viewer/shoe-angle-viewer.component';

export interface StoryStep {
  readonly num: string;
  readonly title: string;
  readonly copy: string;
}

@Component({
  selector: 'app-scroll-story',
  standalone: true,
  imports: [ShoeAngleViewerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="story-pin" #pinRoot aria-label="Workshop story">
      <div class="story-pin__stage">
        <div class="story-pin__shoe">
          <app-shoe-angle-viewer
            [imageUrl]="product.colorways[0].imageUrl"
            [angleImages]="product.colorways[0].angleImages ?? []"
            [alt]="product.name"
            [upperHex]="product.colorways[0].upperHex"
            [accentHex]="product.colorways[0].accentHex"
            [soleHex]="product.colorways[0].soleHex"
          />
        </div>

        <div class="story-pin__copy">
          <span class="story-pin__indicator display-type">
            STEP {{ steps()[activeIndex()].num }} / 0{{ steps().length }}
          </span>
          <h2 class="story-pin__title display-type">
            {{ steps()[activeIndex()].title }}
          </h2>
          <p class="story-pin__text">
            {{ steps()[activeIndex()].copy }}
          </p>

          <div class="story-pin__dots">
            @for (st of steps(); track st.num; let i = $index) {
              <button
                type="button"
                class="story-dot display-type"
                [class.is-active]="activeIndex() === i"
                (click)="activeIndex.set(i)"
              >
                {{ st.num }}
              </button>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .story-pin {
      padding: clamp(32px, 6vw, 72px) clamp(16px, 4vw, 64px);
      background: var(--color-cream);
      border-bottom: 1.5px solid var(--color-ink);
    }

    .story-pin__stage {
      display: grid;
      grid-template-columns: 1fr;
      gap: 28px;
      align-items: center;
      min-height: 60vh;
    }

    @media (min-width: 860px) {
      .story-pin__stage {
        grid-template-columns: 1.1fr 1fr;
      }
    }

    .story-pin__shoe {
      display: flex;
      justify-content: center;
    }

    .story-pin__copy {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .story-pin__indicator {
      font-size: 12px;
      letter-spacing: 0.12em;
      color: var(--workshop-accent, var(--color-tomato));
    }

    .story-pin__title {
      margin: 0;
      font-size: clamp(28px, 4.5vw, 52px);
      line-height: 0.96;
    }

    .story-pin__text {
      margin: 0;
      font-size: 15px;
      line-height: 1.5;
      max-width: 42ch;
    }

    .story-pin__dots {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }

    .story-dot {
      padding: 6px 10px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 11px;
      cursor: pointer;
    }

    .story-dot.is-active {
      background: var(--color-ink);
      color: var(--color-cream);
    }
  `,
})
export class ScrollStoryComponent {
  readonly steps = input.required<readonly StoryStep[]>();
  readonly product = OFFCUT_01;
  readonly activeIndex = signal(0);

  private readonly pinRoot = viewChild<ElementRef<HTMLElement>>('pinRoot');
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const root = this.pinRoot()?.nativeElement;
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 860;
      if (!root || !isDesktop || !this.motion.motionEnabled()) return;

      gsap.registerPlugin(ScrollTrigger);
      const count = this.steps().length;
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: root,
          start: 'top top+=60',
          end: `+=${count * 380}`,
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            const idx = Math.min(count - 1, Math.floor(self.progress * count));
            this.activeIndex.set(idx);
          },
        });
      }, root);

      this.destroyRef.onDestroy(() => ctx.revert());
    });
  }
}
