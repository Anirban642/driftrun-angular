import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { MotionService } from '../../../core/services/motion.service';
import { ShoeArtworkComponent } from '../shoe-artwork/shoe-artwork.component';

@Component({
  selector: 'app-shoe-angle-viewer',
  standalone: true,
  imports: [ShoeArtworkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="angle-view"
      role="group"
      [attr.aria-label]="images().length > 1
        ? alt() + ' photo angles; use the arrow keys to change view'
          + (scrollScrub() ? ', scroll the page to scrub views' : '')
          + (dragRotate() ? ', drag to rotate' : '')
        : null"
      tabindex="0"
      [class.is-draggable]="dragRotate()"
      [class.is-dragging]="isDragging()"
      (focus)="onFocus()"
      (pointerenter)="onPointerEnter($event)"
      (pointermove)="onPointerMove($event)"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerCancel($event)"
      (click)="onClick($event)"
      (keydown)="onKeydown($event)"
    >
      @if (imageUrl()) {
        @for (image of images(); track $index; let i = $index) {
          <div
            class="angle-view__frame"
            [class.is-active]="angleIndex() === i"
            [class.is-leaving]="previousIndex() === i"
            [attr.aria-hidden]="angleIndex() !== i ? 'true' : null"
          >
            <app-shoe-artwork
              [imageUrl]="image"
              [alt]="angleIndex() === i ? alt() : ''"
              [upperHex]="upperHex()"
              [accentHex]="accentHex()"
              [soleHex]="soleHex()"
            />
          </div>
        }
      } @else {
        <div class="angle-view__fallback" [style.background-color]="upperHex()"></div>
      }

      @if (images().length > 1) {
        <div class="angle-view__dots" aria-hidden="true">
          @for (image of images(); track image; let i = $index) {
            <span class="angle-view__dot" [class.is-active]="angleIndex() === i"></span>
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .angle-view {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      border-radius: var(--radius-sm);
      touch-action: pan-y;
    }

    .angle-view.is-draggable {
      cursor: grab;
    }

    .angle-view.is-dragging {
      cursor: grabbing;
    }

    .angle-view:focus-visible {
      outline: 2px solid var(--color-ink);
      outline-offset: 3px;
    }

    .angle-view__frame {
      position: absolute;
      inset: 0;
      opacity: 0;
      transform: scale(1);
      transition: opacity 260ms ease, transform 260ms ease, filter 260ms ease;
      will-change: opacity, transform;
    }

    .angle-view__frame.is-active {
      opacity: 1;
    }

    .angle-view__frame.is-leaving {
      opacity: 0;
    }

    .angle-view:hover .angle-view__frame,
    .angle-view:focus-visible .angle-view__frame {
      transform: scale(1.04);
      filter: drop-shadow(0 10px 8px rgba(28, 27, 26, 0.28));
    }

    .angle-view__frame app-shoe-artwork {
      width: 100%;
      height: 100%;
    }

    .angle-view__dots {
      position: absolute;
      left: 50%;
      bottom: 10px;
      display: flex;
      gap: 6px;
      padding: 5px 7px;
      border-radius: 999px;
      background: rgba(244, 239, 230, 0.84);
      transform: translateX(-50%);
      pointer-events: none;
    }

    .angle-view__dot {
      width: 6px;
      height: 6px;
      border: 1px solid var(--color-ink);
      border-radius: 50%;
      background: transparent;
    }

    .angle-view__dot.is-active {
      background: var(--color-ink);
    }

    .angle-view__fallback {
      width: 100%;
      height: 100%;
      border: 1px solid var(--color-ink);
    }

    @media (prefers-reduced-motion: reduce) {
      .angle-view__frame,
      .angle-view:hover .angle-view__frame,
      .angle-view:focus-visible .angle-view__frame {
        transition: none;
        transform: none;
        filter: none;
      }
    }
  `,
})
export class ShoeAngleViewerComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly motion = inject(MotionService);

  readonly imageUrl = input<string>('');
  readonly alt = input<string>('DRIFTRUN Offcut 01 sneaker');
  readonly upperHex = input<string>('#E43819');
  readonly accentHex = input<string>('#F4EFE6');
  readonly soleHex = input<string>('#E5DEC9');
  readonly angleImages = input<readonly string[]>([]);
  readonly scrollScrub = input(false);
  readonly dragRotate = input(false);
  readonly images = computed(() =>
    [...new Set([this.imageUrl(), ...this.angleImages()])].filter(Boolean)
  );
  readonly angleIndex = signal(0);
  readonly previousIndex = signal<number | null>(null);
  readonly isDragging = signal(false);

  private pointerStartX: number | null = null;
  private dragPointerId: number | null = null;
  private dragLastX = 0;
  private dragRemainder = 0;
  private fadeTimer: ReturnType<typeof setTimeout> | null = null;
  private swipeClickTimer: ReturnType<typeof setTimeout> | null = null;
  private suppressClick = false;
  private scrollFrameId: number | null = null;
  private scrollHandler: (() => void) | null = null;

  constructor() {
    effect(() => {
      const images = this.images();
      this.angleIndex.set(0);
      this.previousIndex.set(null);
      if (typeof Image === 'undefined') return;
      for (const src of images.slice(1)) {
        const preload = new Image();
        preload.src = src;
      }
      this.scrollHandler?.();
    });

    afterNextRender(() => this.connectScrollScrub());

    this.destroyRef.onDestroy(() => {
      if (this.fadeTimer) clearTimeout(this.fadeTimer);
      if (this.swipeClickTimer) clearTimeout(this.swipeClickTimer);
      if (this.scrollHandler && typeof window !== 'undefined') {
        window.removeEventListener('scroll', this.scrollHandler);
        window.removeEventListener('resize', this.scrollHandler);
      }
      if (this.scrollFrameId !== null) cancelAnimationFrame(this.scrollFrameId);
    });
  }

  onFocus(): void {
    if (this.images().length > 1 && this.angleIndex() === 0) this.selectAngle(1);
  }

  onPointerEnter(event: PointerEvent): void {
    if (event.pointerType !== 'touch' && this.images().length > 1 && this.angleIndex() === 0) {
      this.selectAngle(1);
    }
  }

  onPointerMove(event: PointerEvent): void {
    const images = this.images();
    if (event.pointerType === 'touch' || images.length < 2) return;
    if (this.dragPointerId === event.pointerId) {
      this.dragRemainder += event.clientX - this.dragLastX;
      this.dragLastX = event.clientX;
      const steps = Math.trunc(this.dragRemainder / 32);
      if (steps !== 0) {
        this.dragRemainder -= steps * 32;
        const nextIndex = ((this.angleIndex() - steps) % images.length + images.length) % images.length;
        this.selectAngle(nextIndex);
        this.suppressNextClick();
        event.preventDefault();
      }
      return;
    }

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (rect.width <= 0) return;
    const relativeX = Math.max(0, Math.min(0.999, (event.clientX - rect.left) / rect.width));
    const segment = Math.floor(relativeX * images.length);
    this.selectAngle(segment === 0 ? 1 : segment);
  }

  onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'touch') this.pointerStartX = event.clientX;
    if (!this.dragRotate() || event.pointerType === 'touch' || this.images().length < 2) return;
    this.dragPointerId = event.pointerId;
    this.dragLastX = event.clientX;
    this.dragRemainder = 0;
    this.isDragging.set(true);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  onPointerUp(event: PointerEvent): void {
    if (this.dragPointerId === event.pointerId) {
      this.dragPointerId = null;
      this.dragRemainder = 0;
      this.isDragging.set(false);
      return;
    }
    if (event.pointerType !== 'touch' || this.pointerStartX === null) return;
    const delta = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    if (Math.abs(delta) < 36 || this.images().length < 2) return;
    event.preventDefault();
    this.suppressNextClick();
    const direction = delta < 0 ? 1 : -1;
    this.selectAngle((this.angleIndex() + direction + this.images().length) % this.images().length);
  }

  onPointerCancel(event: PointerEvent): void {
    if (this.dragPointerId === event.pointerId) {
      this.dragPointerId = null;
      this.dragRemainder = 0;
      this.isDragging.set(false);
    }
    if (event.pointerType === 'touch') this.pointerStartX = null;
  }

  onClick(event: MouseEvent): void {
    if (!this.suppressClick) return;
    this.suppressClick = false;
    if (this.swipeClickTimer) clearTimeout(this.swipeClickTimer);
    this.swipeClickTimer = null;
    event.preventDefault();
    event.stopPropagation();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const images = this.images();
    if (images.length < 2) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    this.selectAngle((this.angleIndex() + direction + images.length) % images.length);
  }

  private selectAngle(index: number): void {
    if (index === this.angleIndex()) return;
    this.previousIndex.set(this.angleIndex());
    this.angleIndex.set(index);
    if (this.fadeTimer) clearTimeout(this.fadeTimer);
    this.fadeTimer = setTimeout(() => {
      this.previousIndex.set(null);
      this.fadeTimer = null;
    }, 300);
  }

  private suppressNextClick(): void {
    this.suppressClick = true;
    if (this.swipeClickTimer) clearTimeout(this.swipeClickTimer);
    this.swipeClickTimer = setTimeout(() => {
      this.suppressClick = false;
      this.swipeClickTimer = null;
    }, 100);
  }

  private connectScrollScrub(): void {
    if (!this.scrollScrub() || typeof window === 'undefined') return;
    this.scrollHandler = () => {
      if (!this.motion.motionEnabled() || this.scrollFrameId !== null) return;
      this.scrollFrameId = requestAnimationFrame(() => {
        this.scrollFrameId = null;
        const images = this.images();
        const rect = this.host.nativeElement.getBoundingClientRect();
        if (images.length < 2 || rect.height <= 0 || !this.motion.motionEnabled()) return;
        const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
        this.selectAngle(Math.round(progress * (images.length - 1)));
      });
    };
    window.addEventListener('scroll', this.scrollHandler, { passive: true });
    window.addEventListener('resize', this.scrollHandler, { passive: true });
    this.scrollHandler();
  }
}
