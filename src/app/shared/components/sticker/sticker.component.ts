import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-sticker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="sticker display-type" aria-hidden="true">{{ text() }}</span>
  `,
  styles: `
    .sticker {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 6px 10px;
      background: var(--color-sky);
      color: var(--color-ink);
      border: 1px solid var(--color-ink);
      border-radius: 2px;
      font-size: clamp(8px, 0.75vw, 10px);
      line-height: 1;
      letter-spacing: 0.02em;
      white-space: nowrap;
      transform: rotate(7deg);
      user-select: none;
    }
  `,
})
export class StickerComponent {
  readonly text = input.required<string>();
}
