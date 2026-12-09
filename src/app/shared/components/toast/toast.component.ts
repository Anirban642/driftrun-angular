import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (toast.message()) {
      <div
        class="global-toast display-type"
        animate.enter="toast-enter"
        animate.leave="toast-leave"
        role="status"
        aria-live="polite"
        (click)="toast.dismiss()"
      >
        {{ toast.message() }}
      </div>
    }
  `,
  styles: `
    .global-toast {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 9999;
      padding: 12px 20px;
      background: var(--color-ink);
      color: var(--color-cream);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 13px;
      letter-spacing: 0.04em;
      box-shadow: 4px 4px 0 var(--color-tomato);
      cursor: pointer;
      max-width: calc(100vw - 32px);
      text-align: center;
    }

    .toast-enter {
      animation: toastSlideUp 200ms var(--ease-out-expo) both;
    }

    .toast-leave {
      animation: toastSlideDown 160ms ease-in both;
    }

    @keyframes toastSlideUp {
      from {
        opacity: 0;
        transform: translate(-50%, 12px);
      }
      to {
        opacity: 1;
        transform: translate(-50%, 0);
      }
    }

    @keyframes toastSlideDown {
      from {
        opacity: 1;
        transform: translate(-50%, 0);
      }
      to {
        opacity: 0;
        transform: translate(-50%, 12px);
      }
    }
  `,
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
