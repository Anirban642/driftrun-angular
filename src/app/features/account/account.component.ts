import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartItem, CartService, OrderRecord } from '../../core/services/cart.service';
import { TransitionService } from '../../core/services/transition.service';
import { ShoeArtworkComponent } from '../../shared/components/shoe-artwork/shoe-artwork.component';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [RouterLink, ShoeArtworkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="account-page" aria-labelledby="account-heading">
      <div class="account-inner">
        <header class="account-head">
          <div>
            <span class="account-kicker">DRIFTRUN MEMBER</span>
            <h1 id="account-heading" class="account-title display-type">
              Orders
            </h1>
            @if (auth.user(); as u) {
              <p class="account-meta">{{ u.name }} &bull; {{ u.email }} &bull; +91 {{ u.phone }}</p>
            }
          </div>

          <div class="account-actions">
            <button type="button" class="refresh-btn display-type" (click)="cart.syncOrdersFromBackend()">
              {{ cart.loadingOrders() ? 'Syncing...' : 'Refresh' }}
            </button>
            <button type="button" class="logout-btn display-type" (click)="signOut()">
              Sign Out
            </button>
          </div>
        </header>

        <div class="orders-section">
          <div class="orders-section__head">
            <span class="orders-count display-type">
              {{ cart.orders().length }} {{ cart.orders().length === 1 ? 'Order' : 'Orders' }}
            </span>
            <a routerLink="/product/offcut-01" class="shop-link display-type">
              + Shop Offcut 01
            </a>
          </div>

          @if (cart.orders().length === 0) {
            <div class="empty-orders">
              <p class="display-type">No orders yet.</p>
              <a routerLink="/drop" class="cta-drop display-type">Explore Edition 01</a>
            </div>
          } @else {
            <div class="orders-grid">
              @for (ord of cart.orders(); track ord.orderId) {
                <article class="order-tile" [class.is-cancelled]="ord.orderStatus === 'CANCELLED'">
                  <!-- Zone 1: Header Strip (Order ID, Status, Total) -->
                  <div class="order-tile__top">
                    <div class="order-tile__id-group">
                      <span class="order-tile__id display-type">{{ ord.orderId }}</span>
                      <span
                        class="order-tile__status display-type"
                        [class.status--cancelled]="ord.orderStatus === 'CANCELLED'"
                        [class.status--confirmed]="ord.orderStatus !== 'CANCELLED'"
                      >
                        {{ ord.orderStatus || 'CONFIRMED' }}
                      </span>
                    </div>

                    <div class="order-tile__total-box">
                      <span class="meta-label display-type">TOTAL PAID</span>
                      <span class="order-tile__total display-type">₹{{ ord.totalPaid.toLocaleString('en-IN') }}</span>
                    </div>
                  </div>

                  <!-- Zone 2: Key Info Summary Grid -->
                  <div class="order-meta-grid">
                    <div class="meta-cell">
                      <span class="meta-label display-type">ESTIMATED DELIVERY</span>
                      <strong class="meta-value">{{ ord.orderStatus === 'CANCELLED' ? 'Cancelled' : ord.estimatedDelivery }}</strong>
                      <span class="meta-sub">Ordered on {{ ord.createdAt }}</span>
                    </div>

                    <div class="meta-cell">
                      <span class="meta-label display-type">PAYMENT &amp; METHOD</span>
                      <strong class="meta-value">{{ ord.shipping.paymentMethod }} &bull; {{ ord.paymentStatus || 'CONFIRMED' }}</strong>
                      @if (ord.discount > 0) {
                        <span class="meta-sub meta-sub--green">Saved ₹{{ ord.discount.toLocaleString('en-IN') }} (DRIFT50)</span>
                      } @else {
                        <span class="meta-sub">Free All-India Express Shipping</span>
                      }
                    </div>

                    <div class="meta-cell meta-cell--wide">
                      <span class="meta-label display-type">DELIVERY ADDRESS</span>
                      <strong class="meta-value">{{ ord.shipping.fullName }} (+91 {{ ord.shipping.phone }})</strong>
                      <span class="meta-sub">{{ ord.shipping.address }}, {{ ord.shipping.city }} — {{ ord.shipping.pincode }}</span>
                    </div>
                  </div>

                  <!-- Dispatch Stepper (Active Orders Only) -->
                  @if (ord.orderStatus !== 'CANCELLED') {
                    <div class="dispatch-track" aria-label="Order fulfillment progress">
                      <div class="dispatch-step is-done">
                        <span class="dispatch-dot"></span>
                        <span class="display-type">Reserved</span>
                      </div>
                      <div class="dispatch-line is-done"></div>
                      <div class="dispatch-step is-done">
                        <span class="dispatch-dot"></span>
                        <span class="display-type">QC &amp; Packed</span>
                      </div>
                      <div class="dispatch-line"></div>
                      <div class="dispatch-step">
                        <span class="dispatch-dot"></span>
                        <span class="display-type">In Transit ({{ ord.shipping.pincode }})</span>
                      </div>
                    </div>
                  }

                  <!-- Zone 3: Ordered Items with Mini Shoe Artwork -->
                  <ul class="order-tile__items">
                    @for (item of ord.items; track item.productSlug + item.colorwayName + item.size) {
                      <li class="order-item-row">
                        <a [routerLink]="['/product', item.productSlug]" class="order-item-thumb" [title]="'View ' + item.productName">
                          @if (item.imageUrl) {
                            <app-shoe-artwork [imageUrl]="item.imageUrl" [alt]="item.productName + ' ' + item.colorwayName" />
                          } @else {
                            <span class="order-item-swatch" [style.background]="item.colorwayHex || '#D83922'"></span>
                          }
                        </a>

                        <div class="order-item-info">
                          <a [routerLink]="['/product', item.productSlug]" class="order-item-name">
                            {{ item.productName }}
                          </a>
                          <div class="order-item-pills">
                            <span class="spec-pill">{{ item.colorwayName }}</span>
                            <span class="spec-pill">US {{ item.size }}</span>
                            <span class="spec-pill">Qty {{ item.quantity }}</span>
                          </div>
                        </div>

                        <div class="order-item-right">
                          <span class="order-item-price display-type">
                            ₹{{ (item.price * item.quantity).toLocaleString('en-IN') }}
                          </span>
                          <button
                            type="button"
                            class="buy-again-btn display-type"
                            (click)="buyItemAgain(item)"
                          >
                            Buy Again
                          </button>
                        </div>
                      </li>
                    }
                  </ul>

                  <!-- Footer Actions -->
                  <div class="order-tile__foot">
                    @if (ord.orderStatus !== 'CANCELLED') {
                      <button
                        type="button"
                        class="cancel-order-btn display-type"
                        [disabled]="cancellingId() === ord.orderId"
                        (click)="cancelOrder(ord.orderId)"
                      >
                        {{ cancellingId() === ord.orderId ? 'Cancelling...' : 'Cancel Order' }}
                      </button>
                    } @else {
                      <span class="cancelled-note">Stock returned to batch inventory</span>
                    }

                    <button type="button" class="reorder-all-btn display-type" (click)="reorderWholeOrder(ord)">
                      Reorder All
                    </button>
                  </div>
                </article>
              }
            </div>
          }
        </div>
      </div>

      @if (toastMsg()) {
        <div
          class="toast-float display-type"
          animate.enter="toast-enter"
          animate.leave="toast-leave"
          role="status"
          aria-live="polite"
        >
          {{ toastMsg() }}
        </div>
      }
    </section>
  `,
  styles: `
    .account-page {
      min-height: calc(100vh - var(--nav-height));
      background: var(--color-cream);
      color: var(--color-ink);
      padding: var(--space-8) var(--gutter-mobile) var(--space-16);
    }

    @media (min-width: 810px) {
      .account-page {
        padding: var(--space-10) var(--gutter-tablet) var(--space-16);
      }
    }

    @media (min-width: 1440px) {
      .account-page {
        padding: var(--space-12) var(--gutter-desktop) var(--space-16);
      }
    }

    .account-inner {
      max-width: 980px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .account-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: var(--space-4);
      padding-bottom: var(--space-5);
      border-bottom: 1.5px solid var(--color-ink);
    }

    .account-kicker {
      display: block;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.06em;
      opacity: 0.7;
      margin-bottom: 4px;
    }

    .account-title {
      font-size: clamp(32px, 4vw, 48px);
      line-height: 0.95;
    }

    .account-meta {
      font-size: 12px;
      margin-top: 8px;
      opacity: 0.85;
    }

    .account-actions {
      display: flex;
      gap: 10px;
    }

    .refresh-btn,
    .logout-btn {
      padding: 9px 14px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 11px;
      cursor: pointer;
    }

    .refresh-btn {
      background: var(--color-sky);
    }

    .logout-btn {
      background: var(--color-cream);
    }

    .logout-btn:hover {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .orders-section__head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-4);
    }

    .orders-count {
      font-size: 12px;
      letter-spacing: 0.04em;
    }

    .shop-link {
      font-size: 11px;
      text-decoration: underline;
    }

    .empty-orders {
      border: 1.5px solid var(--color-ink);
      background: var(--color-cream);
      padding: var(--space-10);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }

    .cta-drop {
      padding: 12px 18px;
      background: var(--color-tomato);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 11px;
    }

    .orders-grid {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .order-tile {
      border: 1.5px solid var(--color-ink);
      background: var(--color-cream);
      padding: var(--space-5);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .order-tile.is-cancelled {
      opacity: 0.84;
    }

    .order-tile__top {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(28, 27, 26, 0.2);
    }

    .order-tile__id-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .order-tile__id {
      font-size: 18px;
    }

    .order-tile__status {
      font-size: 10px;
      padding: 4px 9px;
      border: 1px solid var(--color-ink);
      letter-spacing: 0.04em;
    }

    .status--confirmed {
      background: #546136;
      color: #F4EFE6;
    }

    .status--cancelled {
      background: #F3D6D0;
      color: #9C2211;
      border-color: #9C2211;
    }

    .order-tile__total-box {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .order-tile__total {
      font-size: 18px;
    }

    .order-meta-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      background: var(--color-cream);
      border: 1px solid rgba(28, 27, 26, 0.2);
      padding: 12px 14px;
    }

    @media (min-width: 720px) {
      .order-meta-grid {
        grid-template-columns: 1fr 1fr 1.4fr;
      }
    }

    .meta-cell {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .meta-label {
      font-size: 9px;
      opacity: 0.65;
      letter-spacing: 0.05em;
    }

    .meta-value {
      font-size: 13px;
      font-weight: 800;
    }

    .meta-sub {
      font-size: 11px;
      opacity: 0.8;
    }

    .meta-sub--green {
      color: #546136;
      font-weight: 700;
      opacity: 1;
    }

    .dispatch-track {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 12px;
      background: var(--color-cream);
      border: 1px solid rgba(28, 27, 26, 0.2);
    }

    .dispatch-step {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 10px;
      opacity: 0.5;
    }

    .dispatch-step.is-done {
      opacity: 1;
    }

    .dispatch-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      border: 1.5px solid var(--color-ink);
    }

    .dispatch-step.is-done .dispatch-dot {
      background: #546136;
    }

    .dispatch-line {
      flex: 1;
      height: 1.5px;
      background: rgba(28, 27, 26, 0.2);
    }

    .dispatch-line.is-done {
      background: #546136;
    }

    .order-tile__items {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .order-item-row {
      display: grid;
      grid-template-columns: 64px 1fr auto;
      align-items: center;
      gap: 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(28, 27, 26, 0.14);
    }

    .order-item-row:last-child {
      padding-bottom: 0;
      border-bottom: none;
    }

    .order-item-thumb {
      width: 64px;
      height: 64px;
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .order-item-swatch {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 1px solid var(--color-ink);
    }

    .order-item-info {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .order-item-name {
      font-size: 14px;
      font-weight: 800;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .order-item-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .spec-pill {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 7px;
      background: var(--color-cream);
      border: 1px solid rgba(28, 27, 26, 0.35);
    }

    .order-item-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
    }

    .order-item-price {
      font-size: 14px;
    }

    .buy-again-btn {
      padding: 5px 9px;
      font-size: 9px;
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      border-radius: var(--radius-sm);
      cursor: pointer;
    }

    .buy-again-btn:hover {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .order-tile__foot {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding-top: 12px;
      border-top: 1px solid rgba(28, 27, 26, 0.2);
    }

    .cancelled-note {
      font-size: 11px;
      opacity: 0.7;
    }

    .cancel-order-btn {
      padding: 8px 13px;
      font-size: 10px;
      background: transparent;
      color: #D83922;
      border: 1.5px solid #D83922;
      border-radius: var(--radius-sm);
      cursor: pointer;
    }

    .cancel-order-btn:hover:not(:disabled) {
      background: #D83922;
      color: var(--color-cream);
    }

    .cancel-order-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .reorder-all-btn {
      padding: 8px 14px;
      font-size: 10px;
      background: var(--color-tomato);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      cursor: pointer;
    }

    .reorder-all-btn:hover {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .toast-float {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 999;
      max-width: min(380px, calc(100vw - 40px));
      padding: 12px 16px;
      background: var(--color-ink);
      color: var(--color-cream);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 11px;
      letter-spacing: 0.03em;
      box-shadow: 0 8px 24px rgba(28, 27, 26, 0.24);
    }

    .toast-enter {
      animation: toastIn 180ms ease-out both;
    }

    .toast-leave {
      animation: toastOut 140ms ease-in both;
    }

    @keyframes toastIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes toastOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(8px); }
    }
  `,
})
export class AccountComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly transition = inject(TransitionService);

  readonly toastMsg = signal<string>('');
  readonly cancellingId = signal<string | null>(null);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    const showCurtain = this.cart.orders().length === 0;
    if (showCurtain) {
      this.transition.showLoading('SYNCING ORDERS...');
    }
    void this.cart.syncOrdersFromBackend().finally(() => {
      if (showCurtain) {
        this.transition.hideLoading();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  private showToast(message: string): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastMsg.set(message);
    this.toastTimer = setTimeout(() => {
      this.toastMsg.set('');
      this.toastTimer = null;
    }, 3000);
  }

  buyItemAgain(item: CartItem): void {
    this.cart.addItem({
      productSlug: item.productSlug,
      productName: item.productName,
      colorwayName: item.colorwayName,
      colorwayHex: item.colorwayHex,
      size: item.size,
      price: item.price,
      imageUrl: item.imageUrl,
    });
    this.showToast(`Added ${item.productName} (US ${item.size}) to bag.`);
    this.cart.openDrawer();
  }

  reorderWholeOrder(ord: OrderRecord): void {
    for (const item of ord.items) {
      for (let i = 0; i < item.quantity; i++) {
        this.cart.addItem({
          productSlug: item.productSlug,
          productName: item.productName,
          colorwayName: item.colorwayName,
          colorwayHex: item.colorwayHex,
          size: item.size,
          price: item.price,
          imageUrl: item.imageUrl,
        });
      }
    }
    this.showToast(`Reordered ${ord.items.length} item(s) into your bag.`);
    this.cart.openDrawer();
  }

  async cancelOrder(orderId: string): Promise<void> {
    this.cancellingId.set(orderId);
    try {
      await this.cart.cancelOrder(orderId);
      this.showToast(`Order ${orderId} cancelled.`);
    } catch (err: unknown) {
      const detail = (err as { error?: { detail?: string } })?.error?.detail;
      this.showToast(detail || 'Unable to cancel order.');
    } finally {
      this.cancellingId.set(null);
    }
  }

  signOut(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
