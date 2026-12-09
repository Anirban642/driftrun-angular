import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionService } from '../../../core/services/motion.service';

@Component({
  selector: 'app-stitch-line',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stitch-wrap" aria-hidden="true">
      <svg
        class="stitch-svg"
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          #stitchPath
          d="M0 14 Q 150 2, 300 14 T 600 14 T 900 14 T 1200 14"
          [attr.stroke]="color()"
          stroke-width="1.5"
          stroke-dasharray="8 6"
          stroke-linecap="round"
        />
      </svg>
    </div>
  `,
  styles: `
    .stitch-wrap {
      width: 100%;
      overflow: hidden;
      padding: 4px 0;
      pointer-events: none;
    }

    .stitch-svg {
      display: block;
      width: 100%;
      height: 22px;
    }
  `,
})
export class StitchLineComponent {
  readonly color = input<string>('var(--color-ink)');
  private readonly stitchPath = viewChild<ElementRef<SVGPathElement>>('stitchPath');
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const el = this.stitchPath()?.nativeElement;
      if (!el || !this.motion.motionEnabled()) return;

      gsap.registerPlugin(ScrollTrigger);
      const length = el.getTotalLength();
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              end: 'top 45%',
              scrub: 0.6,
            },
          }
        );
      });

      this.destroyRef.onDestroy(() => ctx.revert());
    });
  }
}
