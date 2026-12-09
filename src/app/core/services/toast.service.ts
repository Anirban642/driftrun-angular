import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly message = signal<string>('');
  private timerId: ReturnType<typeof setTimeout> | null = null;

  show(msg: string, durationMs = 3000): void {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.message.set(msg);
    this.timerId = setTimeout(() => {
      this.message.set('');
      this.timerId = null;
    }, durationMs);
  }

  dismiss(): void {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.message.set('');
  }
}
