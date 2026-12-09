import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import gsap from 'gsap';
import { CartService } from '../../core/services/cart.service';
import { MotionService } from '../../core/services/motion.service';
import { ShoeArtworkComponent } from '../../shared/components/shoe-artwork/shoe-artwork.component';

@Component({
  selector: 'app-order-confirmed',
  standalone: true,
  imports: [ShoeArtworkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="confirm-page" aria-labelledby="confirm-heading">
      <div class="confirm-card">
        @if (!packingDone()) {
          <div class="pack-stage" aria-label="Packing your order">
            <svg class="pack-svg" viewBox="0 0 320 140" fill="none">
              <!-- Open Box -->
              <g class="pack-box">
                <rect x="70" y="68" width="90" height="52" fill="#E8DFCF" stroke="#1C1B1A" stroke-width="2" />
                <path class="pack-lid" d="M66 68 L115 52 L164 68" fill="#FAF6EE" stroke="#1C1B1A" stroke-width="2" />
                <text x="115" y="98" text-anchor="middle" font-size="9" font-weight="800" fill="#1C1B1A">
                  {{ orderId() || 'DR-01' }}
                </text>
              </g>
              <!-- Shoe dropping in -->
              <g class="pack-shoe">
                <path d="M90 36 Q115 24 138 38 L142 48 L86 48 Z" fill="#D83922" stroke="#1C1B1A" stroke-width="2" />
              </g>
              <!-- Truck -->
              <g class="pack-truck" transform="translate(190, 56)">
                <rect x="0" y="12" width="74" height="44" fill="#1C1B1A" />
                <rect x="74" y="24" width="26" height="32" fill="#D83922" stroke="#1C1B1A" stroke-width="2" />
                <circle cx="20" cy="60" r="8" fill="#F4EFE6" stroke="#1C1B1A" stroke-width="2" />
                <circle cx="84" cy="60" r="8" fill="#F4EFE6" stroke="#1C1B1A" stroke-width="2" />
              </g>
            </svg>
            <p class="pack-label display-type">PACKING &amp; STAMPING {{ orderId() }}...</p>
            <button type="button" class="pack-skip display-type" (click)="skipPacking()">SKIP →</button>
          </div>
        } @else {
          <div class="confirm-tick-wrap" aria-hidden="true">
            <svg class="confirm-tick" viewBox="0 0 64 64" fill="none">
              <circle class="confirm-tick__circle" cx="32" cy="32" r="29" />
              <path class="confirm-tick__check" d="M20 33.5L28 41.5L44.5 23.5" />
            </svg>
          </div>

          <span class="confirm-kicker">DRIFTRUN DISPATCH</span>
          <h1 id="confirm-heading" class="confirm-title display-type">ORDER CONFIRMED</h1>

          @if (order(); as ord) {
            <div class="confirm-meta">
              <div class="confirm-meta__row">
                <span class="confirm-label">ORDER ID</span>
                <span class="confirm-value display-type">{{ ord.orderId }}</span>
              </div>
              <div class="confirm-meta__row">
                <span class="confirm-label">PAYMENT</span>
                <span
                  class="confirm-badge display-type"
                  [class.confirm-badge--paid]="ord.paymentStatus === 'PAID'"
                >
                  {{ ord.paymentStatus === 'PAID' ? 'PAID' : 'COD CONFIRMED' }}
                </span>
              </div>
              <div class="confirm-meta__row">
                <span class="confirm-label">EST. DELIVERY</span>
                <span class="confirm-value">{{ ord.estimatedDelivery }}</span>
              </div>
              <div class="confirm-meta__row">
                <span class="confirm-label">TOTAL PAID</span>
                <span class="confirm-value display-type">₹{{ ord.totalPaid.toLocaleString('en-IN') }}</span>
              </div>
            </div>

            <div class="confirm-items" aria-label="Ordered items">
              @for (item of ord.items; track item.productSlug + item.colorwayName + item.size) {
                <div class="confirm-item">
                  <div class="confirm-item__art">
                    <app-shoe-artwork [upperHex]="item.colorwayHex" />
                  </div>
                  <div class="confirm-item__info">
                    <span class="confirm-item__name display-type">{{ item.productName }}</span>
                    <span class="confirm-item__sub">
                      {{ item.colorwayName }} · US {{ item.size }} · Qty {{ item.quantity }}
                    </span>
                  </div>
                  <span class="confirm-item__price display-type">
                    ₹{{ (item.price * item.quantity).toLocaleString('en-IN') }}
                  </span>
                </div>
              }
            </div>
          } @else {
            <p class="confirm-fallback">
              Your order <strong>{{ orderId() }}</strong> has been recorded.
            </p>
          }

          <div class="confirm-redirect">
            <div class="confirm-redirect__bar">
              <div class="confirm-redirect__fill" [style.width.%]="progressPercent()"></div>
            </div>
            <p class="confirm-redirect__text">
              Redirecting to your Orders in {{ secondsLeft() }}s...
            </p>
          </div>

          <button type="button" class="confirm-cta display-type" (click)="goToOrders()">
            View Orders Now
          </button>
        }
      </div>
    </section>
  `,
  styles: `
    .confirm-page {
      min-height: calc(100dvh - 120px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: clamp(24px, 5vw, 56px) 16px;
      background: var(--color-cream);
    }

    .confirm-card {
      width: 100%;
      max-width: 560px;
      background: var(--color-cream);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: clamp(24px, 4vw, 40px);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 16px;
    }

    .pack-stage {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      padding: 16px 0;
    }

    .pack-svg {
      width: 100%;
      max-width: 320px;
      height: auto;
      overflow: hidden;
    }

    .pack-label {
      margin: 0;
      font-size: 13px;
      letter-spacing: 0.08em;
    }

    .pack-skip {
      padding: 8px 14px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      font-size: 11px;
      cursor: pointer;
    }

    .confirm-tick-wrap { width: 68px; height: 68px; display: flex; align-items: center; justify-content: center; }
    .confirm-tick { width: 64px; height: 64px; }
    .confirm-tick__circle { stroke: var(--color-olive, #546136); stroke-width: 1.5; stroke-dasharray: 184; stroke-dashoffset: 184; animation: drawCircle 520ms var(--ease-out-expo) forwards; }
    .confirm-tick__check { stroke: var(--color-ink); stroke-width: 2; stroke-linecap: square; stroke-dasharray: 44; stroke-dashoffset: 44; animation: drawCheck 380ms var(--ease-out-expo) 260ms forwards; }
    @keyframes drawCircle { to { stroke-dashoffset: 0; } }
    @keyframes drawCheck { to { stroke-dashoffset: 0; } }
    .confirm-kicker { font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: var(--color-olive, #546136); }
    .confirm-title { margin: 0; font-size: clamp(28px, 4vw, 40px); line-height: 1; }
    .confirm-meta { width: 100%; border: 1.5px solid var(--color-ink); border-radius: var(--radius-sm); padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; text-align: left; background: rgba(255,255,255,0.45); }
    .confirm-meta__row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; }
    .confirm-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; opacity: 0.7; }
    .confirm-value { font-weight: 600; }
    .confirm-badge { padding: 3px 8px; border: 1.5px solid var(--color-ink); border-radius: var(--radius-sm); font-size: 11px; }
    .confirm-badge--paid { background: var(--color-olive, #546136); color: var(--color-cream); border-color: var(--color-olive, #546136); }
    .confirm-items { width: 100%; display: flex; flex-direction: column; gap: 8px; }
    .confirm-item { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1.5px solid var(--color-ink); border-radius: var(--radius-sm); text-align: left; }
    .confirm-item__art { flex-shrink: 0; width: 64px; height: 44px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .confirm-item__info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .confirm-item__name { font-size: 14px; }
    .confirm-item__sub { font-size: 12px; opacity: 0.75; }
    .confirm-item__price { font-size: 14px; white-space: nowrap; }
    .confirm-redirect { width: 100%; display: flex; flex-direction: column; gap: 8px; }
    .confirm-redirect__bar { width: 100%; height: 4px; background: rgba(28,27,26,0.14); border-radius: 2px; overflow: hidden; }
    .confirm-redirect__fill { height: 100%; background: var(--color-tomato); transition: width 250ms linear; }
    .confirm-redirect__text { margin: 0; font-size: 12px; opacity: 0.75; }
    .confirm-cta { width: 100%; padding: 14px 20px; background: var(--color-ink); color: var(--color-cream); border: 1.5px solid var(--color-ink); border-radius: var(--radius-sm); font-size: 14px; letter-spacing: 0.06em; cursor: pointer; }
  `,
})
export class OrderConfirmedComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cart = inject(CartService);
  private readonly motion = inject(MotionService);

  readonly orderId = signal<string>('');
  readonly packingDone = signal<boolean>(false);
  readonly secondsLeft = signal<number>(3);
  readonly progressPercent = computed(() => ((3 - this.secondsLeft()) / 3) * 100);
  readonly order = computed(() => {
    const id = this.orderId();
    return this.cart.orders().find((o) => o.orderId === id) ?? this.cart.orders()[0] ?? null;
  });

  private countdownTimer: ReturnType<typeof setInterval> | null = null;
  private packCtx: gsap.Context | null = null;
  private navigated = false;

  constructor() {
    afterNextRender(() => {
      if (!this.motion.motionEnabled()) {
        this.skipPacking();
        return;
      }
      this.packCtx = gsap.context(() => {
        const tl = gsap.timeline({ onComplete: () => this.skipPacking() });
        tl.to('.pack-shoe', { y: 34, duration: 0.7, ease: 'bounce.out' })
          .to('.pack-lid', { y: 4, duration: 0.4, ease: 'power2.inOut' })
          .to('.pack-box', { x: 115, scale: 0.7, opacity: 0, duration: 0.8, ease: 'power2.in' })
          .to('.pack-truck', { x: 150, duration: 1.1, ease: 'power2.in' });
      });
    });
  }

  ngOnInit(): void {
    this.cart.closeDrawer();
    this.orderId.set(this.route.snapshot.paramMap.get('orderId') ?? '');
    if (this.cart.orders().length === 0) {
      void this.cart.syncOrdersFromBackend();
    }
  }

  skipPacking(): void {
    if (this.packingDone()) return;
    this.packCtx?.revert();
    this.packingDone.set(true);
    this.startCountdown();
  }

  private startCountdown(): void {
    if (this.countdownTimer) return;
    this.countdownTimer = setInterval(() => {
      const next = this.secondsLeft() - 1;
      if (next <= 0) {
        this.secondsLeft.set(0);
        this.goToOrders();
      } else {
        this.secondsLeft.set(next);
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    this.packCtx?.revert();
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  goToOrders(): void {
    if (this.navigated) return;
    this.navigated = true;
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
    void this.router.navigateByUrl('/account');
  }
}
