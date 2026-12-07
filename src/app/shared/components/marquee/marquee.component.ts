import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SITE_BRAND } from '../../../data/site.data';

@Component({
  selector: 'app-marquee',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="marquee" aria-label="Brand ticker">
      <div class="marquee__track">
        @for (copy of copies; track copy) {
          <span class="marquee__item display-type" [attr.aria-hidden]="copy > 0">
            {{ text() }}&nbsp;&nbsp;•&nbsp;&nbsp;{{ text() }}&nbsp;&nbsp;•&nbsp;&nbsp;
          </span>
        }
      </div>
    </div>
  `,
  styles: `
    .marquee {
      width: 100%;
      height: 44px;
      background: var(--color-ink);
      color: #F4EFE6;
      display: flex;
      align-items: center;
      overflow: hidden;
      user-select: none;
      border-top: 1px solid var(--color-ink);
      border-bottom: 1px solid var(--color-ink);
    }

    .marquee__track {
      display: flex;
      width: max-content;
      white-space: nowrap;
      will-change: transform;
      animation: marqueeScroll 26s linear infinite;
    }

    .marquee:hover .marquee__track {
      animation-play-state: paused;
    }

    .marquee__item {
      display: inline-block;
      color: #F4EFE6;
      font-size: clamp(13px, 1.25vw, 16px);
      font-weight: 800;
      line-height: 1;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    @keyframes marqueeScroll {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-50%, 0, 0); }
    }
  `,
})
export class MarqueeComponent {
  readonly text = input<string>(SITE_BRAND.marqueeSegment);
  readonly copies = [0, 1] as const;
}
