import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (routerLink()) {
      <a
        [routerLink]="routerLink()"
        class="btn display-type"
        [class.btn--sm]="size() === 'sm'"
        [class.btn--solid]="variant() === 'solid'"
      >
        <ng-content />
      </a>
    } @else {
      <button
        type="button"
        class="btn display-type"
        [class.btn--sm]="size() === 'sm'"
        [class.btn--solid]="variant() === 'solid'"
        [attr.aria-expanded]="ariaExpanded()"
        (click)="pressed.emit()"
      >
        <ng-content />
      </button>
    }
  `,
  styles: `
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px 18px;
      font-size: 11px;
      line-height: 1;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      color: var(--color-ink);
      background: transparent;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      white-space: nowrap;
      transition: background var(--dur-fast) var(--ease-out-expo),
        color var(--dur-fast) var(--ease-out-expo),
        transform var(--dur-fast) var(--ease-spring);
    }

    .btn--sm {
      padding: 8px 14px;
      font-size: 10px;
    }

    .btn--solid {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .btn:hover {
      background: var(--color-ink);
      color: var(--color-cream);
      transform: translateY(-1px);
    }

    .btn--solid:hover {
      background: var(--color-tomato-deep);
      border-color: var(--color-tomato-deep);
      color: var(--color-cream);
    }

    .btn:active {
      transform: scale(0.97);
    }
  `,
})
export class ButtonComponent {
  readonly variant = input<'outline' | 'solid'>('outline');
  readonly size = input<'sm' | 'md'>('md');
  readonly routerLink = input<string | readonly (string | number)[] | null>(null);
  readonly ariaExpanded = input<boolean | null>(null);
  readonly pressed = output<void>();
}
