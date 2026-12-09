import { ChangeDetectionStrategy, Component, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, SavedAddress } from '../../../core/services/auth.service';
import {
  CartService,
  OrderRecord,
  PROMO_THRESHOLD_INR,
  PaymentMethod,
} from '../../../core/services/cart.service';
import { ShoeArtworkComponent } from '../shoe-artwork/shoe-artwork.component';

type DrawerView = 'bag' | 'checkout' | 'orders';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [ShoeArtworkComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (cart.drawerOpen()) {
      <div
        class="backdrop"
        animate.enter="backdrop-enter"
        animate.leave="backdrop-leave"
        (click)="close()"
        aria-hidden="true"
      ></div>
      <aside
        class="drawer"
        animate.enter="drawer-enter"
        animate.leave="drawer-leave"
        role="dialog"
        aria-modal="true"
        aria-label="Your shopping bag"
      >
        <div class="drawer__head">
          <div>
            <span class="drawer__kicker">DRIFTRUN / DISPATCH</span>
            <h2 class="drawer__title display-type">
              @switch (view()) {
                @case ('checkout') { Delivery &amp; Pay }
                @case ('orders') { Orders ({{ cart.orders().length }}) }
                @default { Your Bag ({{ cart.totalCount() }}) }
              }
            </h2>
          </div>
          <div class="drawer__head-actions">
            @if (cart.orders().length > 0 && view() !== 'orders') {
              <button type="button" class="drawer__tab-btn display-type" (click)="view.set('orders')">
                Orders ({{ cart.orders().length }})
              </button>
            } @else if (view() === 'orders') {
              <button type="button" class="drawer__tab-btn display-type" (click)="view.set('bag')">
                Bag ({{ cart.totalCount() }})
              </button>
            }
            <button type="button" class="drawer__close display-type" (click)="close()">Close</button>
          </div>
        </div>

        @if (view() === 'bag' || view() === 'checkout') {
          <div class="promo-meter" [class.promo-meter--unlocked]="cart.qualifiesForPromo()">
            @if (cart.qualifiesForPromo()) {
              <span>🎉 <strong>50% OFF UNLOCKED!</strong> (Orders above ₹{{ threshold.toLocaleString('en-IN') }})</span>
            } @else if (cart.totalCount() > 0) {
              <span>Add <strong>₹{{ cart.amountToPromo().toLocaleString('en-IN') }}</strong> more to unlock <strong>50% OFF</strong>!</span>
            } @else {
              <span>Get <strong>UP TO 50% OFF</strong> on all orders above <strong>₹{{ threshold.toLocaleString('en-IN') }}</strong></span>
            }
          </div>
        }

        <div class="drawer__body">
          @switch (view()) {
            @case ('orders') {
              @if (cart.orders().length === 0) {
                <div class="drawer__empty" animate.enter="tab-enter" animate.leave="tab-leave">
                  <p class="drawer__empty-title display-type">No reservations yet.</p>
                  <p class="drawer__empty-sub">Completed orders are saved to your account automatically.</p>
                </div>
              } @else {
                <div class="orders-list" animate.enter="tab-enter" animate.leave="tab-leave">
                  @for (ord of cart.orders(); track ord.orderId) {
                    <div class="order-card">
                      <div class="order-card__top">
                        <span class="order-card__id display-type">{{ ord.orderId }}</span>
                        <span class="order-card__badge display-type">
                          {{ ord.shipping.paymentMethod }} · {{ ord.orderStatus || 'CONFIRMED' }}
                        </span>
                      </div>
                      <p class="order-card__meta">
                        Placed {{ ord.createdAt }} · Est. delivery <strong>{{ ord.estimatedDelivery }}</strong>
                      </p>
                      <p class="order-card__addr">
                        {{ ord.shipping.fullName }} ({{ ord.shipping.phone }}) — {{ ord.shipping.city }} {{ ord.shipping.pincode }}
                      </p>
                      <ul class="order-card__items">
                        @for (it of ord.items; track it.productSlug + it.colorwayName + it.size) {
                          <li class="order-card__item-row">
                            <span class="order-card__mini-thumb">
                              @if (it.imageUrl) {
                                <app-shoe-artwork [imageUrl]="it.imageUrl" [alt]="it.productName + ' ' + it.colorwayName" />
                              }
                            </span>
                            <span>{{ it.quantity }}× {{ it.productName }} ({{ it.colorwayName }}, US {{ it.size }})</span>
                          </li>
                        }
                      </ul>
                      <div class="order-card__total display-type">
                        <span>PAID TOTAL</span>
                        <span>₹{{ ord.totalPaid.toLocaleString('en-IN') }}</span>
                      </div>
                    </div>
                  }
                </div>
              }
            }

            @case ('checkout') {
              <form
                class="checkout-form"
                animate.enter="tab-enter"
                animate.leave="tab-leave"
                (ngSubmit)="submitOrder()"
              >
                <button type="button" class="back-link display-type" (click)="view.set('bag')">
                  ← Back to Bag
                </button>

                @if (auth.addresses().length > 0) {
                  <div class="saved-addr-section">
                    <div class="saved-addr-head">
                      <span class="field__label display-type">SAVED ADDRESSES</span>
                      <button
                        type="button"
                        class="saved-addr-toggle display-type"
                        (click)="toggleNewAddressForm()"
                      >
                        {{ showNewAddressForm() ? 'Use Saved' : '+ Add New' }}
                      </button>
                    </div>
                    <div class="saved-addr-list">
                      @for (addr of auth.addresses(); track addr.id) {
                        <div
                          class="saved-addr-card"
                          [class.is-selected]="selectedAddressId() === addr.id && !showNewAddressForm()"
                          (click)="selectSavedAddress(addr)"
                        >
                          <div class="saved-addr-card__top">
                            <span class="saved-addr-tag display-type">{{ addr.label }}</span>
                            @if (addr.isDefault) {
                              <span class="saved-addr-default">DEFAULT</span>
                            }
                            <button
                              type="button"
                              class="saved-addr-del"
                              aria-label="Delete address"
                              (click)="removeSavedAddress(addr.id, $event)"
                            >
                              ×
                            </button>
                          </div>
                          <strong class="saved-addr-name">{{ addr.fullName }} · {{ addr.phone }}</strong>
                          <span class="saved-addr-line">{{ addr.address }}, {{ addr.city }} — {{ addr.pincode }}</span>
                        </div>
                      }
                    </div>
                  </div>
                }

                @if (showNewAddressForm() || auth.addresses().length === 0) {
                  <label class="field">
                  <span class="field__label display-type">FULL NAME *</span>
                  <input
                    type="text"
                    name="fullName"
                    [(ngModel)]="fullName"
                    placeholder="e.g. Anirban Das"
                    required
                  />
                </label>

                <div class="field-row">
                  <label class="field">
                    <span class="field__label display-type">MOBILE (+91) *</span>
                    <input
                      type="tel"
                      name="phone"
                      [(ngModel)]="phone"
                      maxlength="10"
                      placeholder="10-digit number"
                      required
                    />
                  </label>
                  <label class="field">
                    <span class="field__label display-type">PINCODE *</span>
                    <input
                      type="text"
                      name="pincode"
                      [(ngModel)]="pincode"
                      maxlength="6"
                      placeholder="e.g. 700091"
                      required
                    />
                  </label>
                </div>

                <label class="field">
                  <span class="field__label display-type">CITY &amp; STATE *</span>
                  <input
                    type="text"
                    name="city"
                    [(ngModel)]="city"
                    placeholder="e.g. Kolkata, West Bengal"
                    required
                  />
                </label>

                <label class="field">
                  <span class="field__label display-type">STREET / FLAT ADDRESS *</span>
                  <input
                    type="text"
                    name="address"
                    [(ngModel)]="address"
                    placeholder="House / Flat no., Street, Landmark"
                    required
                  />
                </label>

                <div class="save-addr-row">
                  <label class="save-addr-check">
                    <input type="checkbox" name="saveForFuture" [(ngModel)]="saveForFuture" />
                    <span>Save this address</span>
                  </label>
                  @if (saveForFuture) {
                    <select class="save-addr-label" name="addressLabel" [(ngModel)]="addressLabel">
                      <option value="Home">Home</option>
                      <option value="Work">Work</option>
                      <option value="Other">Other</option>
                    </select>
                  }
                </div>
                }

                <div class="field">
                  <span class="field__label display-type">PAYMENT METHOD</span>
                  <div class="pay-grid">
                    @for (pm of paymentOptions; track pm.id) {
                      <button
                        type="button"
                        class="pay-pill"
                        [class.pay-pill--active]="paymentMethod() === pm.id"
                        (click)="paymentMethod.set(pm.id)"
                      >
                        <strong class="display-type">{{ pm.label }}</strong>
                        <span>{{ pm.sub }}</span>
                      </button>
                    }
                  </div>
                </div>

                @if (formError()) {
                  <p class="form-error">{{ formError() }}</p>
                }

                <button type="submit" class="drawer__primary-btn display-type" [disabled]="submitting()">
                  {{ submitting() ? 'Processing Order...' : 'Confirm Order — ₹' + cart.finalTotal().toLocaleString('en-IN') }}
                </button>
              </form>
            }

            @default {
              @if (cart.items().length === 0) {
                <div class="drawer__empty" animate.enter="tab-enter" animate.leave="tab-leave">
                  <p class="drawer__empty-title display-type">Your bag is empty.</p>
                  <p class="drawer__empty-sub">Pick a colorway from Edition 01 — Offcut 01 (₹1,799) to get started.</p>
                </div>
              } @else {
                <ul class="bag-list" animate.enter="tab-enter" animate.leave="tab-leave">
                  @for (item of cart.items(); track item.id) {
                    <li class="bag-item">
                      <div class="bag-item__thumb">
                        @if (item.imageUrl) {
                          <app-shoe-artwork [imageUrl]="item.imageUrl" [alt]="item.productName + ' ' + item.colorwayName" />
                        } @else {
                          <span class="bag-item__tag display-type">{{ item.colorwayName }}</span>
                        }
                      </div>
                      <div class="bag-item__meta">
                        <div class="bag-item__top">
                          <span class="bag-item__name">{{ item.productName }}</span>
                          <span class="bag-item__price display-type">₹{{ (item.price * item.quantity).toLocaleString('en-IN') }}</span>
                        </div>
                        <p class="bag-item__sub">{{ item.colorwayName }} · US {{ item.size }}</p>
                        <div class="bag-item__controls">
                          <div class="qty-box">
                            <button type="button" aria-label="Decrease quantity" (click)="cart.updateQuantity(item.id, -1)">−</button>
                            <span>{{ item.quantity }}</span>
                            <button type="button" aria-label="Increase quantity" (click)="cart.updateQuantity(item.id, 1)">+</button>
                          </div>
                          <button type="button" class="remove-btn" (click)="cart.removeItem(item.id)">Remove</button>
                        </div>
                      </div>
                    </li>
                  }
                </ul>
              }
            }
          }
        </div>

        @if (view() === 'bag' && cart.items().length > 0) {
          <div class="drawer__foot">
            <div class="drawer__row">
              <span>SUBTOTAL</span>
              <span>₹{{ cart.subtotal().toLocaleString('en-IN') }}</span>
            </div>
            @if (cart.qualifiesForPromo()) {
              <div class="drawer__row drawer__row--discount">
                <span>DRIFT50 PROMO (50% OFF)</span>
                <span>−₹{{ cart.discountAmount().toLocaleString('en-IN') }}</span>
              </div>
            }
            <div class="drawer__row">
              <span>ALL-INDIA EXPRESS SHIPPING</span>
              <span>FREE</span>
            </div>
            <div class="drawer__row drawer__row--total display-type">
              <span>TOTAL PAYABLE</span>
              <span>₹{{ cart.finalTotal().toLocaleString('en-IN') }}</span>
            </div>
            <button type="button" class="drawer__primary-btn display-type" (click)="proceedToCheckout()">
              {{ auth.isAuthenticated() ? 'Proceed to Checkout — ₹' + cart.finalTotal().toLocaleString('en-IN') : 'Sign In to Checkout — ₹' + cart.finalTotal().toLocaleString('en-IN') }}
            </button>
          </div>
        }
      </aside>
    }
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--z-drawer);
      background: rgba(28, 27, 26, 0.48);
    }

    .drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: min(460px, 100vw);
      z-index: calc(var(--z-drawer) + 1);
      background: var(--color-cream);
      color: var(--color-ink);
      border-left: 1px solid var(--color-ink);
      display: flex;
      flex-direction: column;
    }

    .backdrop-enter {
      animation: fadeIn 220ms ease both;
    }

    .backdrop-leave {
      animation: fadeOut 180ms ease both;
    }

    .drawer-enter {
      animation: slideInRight 340ms var(--ease-out-expo) both;
    }

    .drawer-leave {
      animation: slideOutRight 260ms var(--ease-out-expo) both;
    }

    .tab-enter {
      animation: tabIn 180ms var(--ease-out-expo) both;
    }

    .tab-leave {
      animation: tabOut 130ms ease-in both;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes fadeOut {
      from { opacity: 1; }
      to { opacity: 0; }
    }

    @keyframes slideInRight {
      from { transform: translateX(100%); }
      to { transform: translateX(0); }
    }

    @keyframes slideOutRight {
      from { transform: translateX(0); }
      to { transform: translateX(100%); }
    }

    @keyframes tabIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes tabOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(-4px); }
    }

    .drawer__head {
      padding: var(--space-4) var(--space-6);
      border-bottom: 1px solid var(--color-ink);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .drawer__head-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .drawer__kicker {
      display: block;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.05em;
    }

    .drawer__title {
      font-size: 20px;
      line-height: 1.05;
      margin-top: 2px;
    }

    .drawer__close,
    .drawer__tab-btn {
      padding: 6px 11px;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 10px;
      font-weight: 700;
      cursor: pointer;
    }

    .drawer__tab-btn {
      background: var(--color-sky);
    }

    .drawer__close:hover,
    .drawer__tab-btn:hover {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .promo-meter {
      padding: 10px var(--space-6);
      background: var(--color-sky);
      color: var(--color-ink);
      border-bottom: 1px solid var(--color-ink);
      font-size: 11px;
      letter-spacing: 0.02em;
      text-align: center;
    }

    .promo-meter--unlocked {
      background: #546136;
      color: #F4EFE6;
    }

    .drawer__body {
      flex: 1;
      overflow-y: auto;
      padding: var(--space-6);
    }

    .drawer__empty {
      padding: var(--space-12) 0;
      text-align: center;
    }

    .drawer__empty-title {
      font-size: 18px;
      margin-bottom: 6px;
    }

    .drawer__empty-sub {
      font-size: 12px;
      opacity: 0.8;
    }

    .bag-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .bag-item {
      display: grid;
      grid-template-columns: 88px 1fr;
      gap: var(--space-3);
      padding-bottom: var(--space-4);
      border-bottom: 1px solid rgba(28, 27, 26, 0.2);
    }

    .bag-item__thumb {
      aspect-ratio: 1 / 1;
      border: 1px solid var(--color-ink);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 6px;
      overflow: hidden;
    }

    .bag-item__tag {
      font-size: 9px;
      background: var(--color-cream);
      border: 1px solid var(--color-ink);
      padding: 2px 5px;
    }

    .bag-item__meta {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .bag-item__top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--space-2);
    }

    .bag-item__name {
      font-size: 13px;
      font-weight: 700;
    }

    .bag-item__price {
      font-size: 13px;
    }

    .bag-item__sub {
      font-size: 11px;
      opacity: 0.8;
      margin: 2px 0 8px;
    }

    .bag-item__controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .qty-box {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
    }

    .qty-box button {
      width: 26px;
      height: 24px;
      font-weight: 700;
    }

    .qty-box span {
      padding: 0 8px;
      font-size: 11px;
      font-weight: 700;
    }

    .remove-btn {
      font-size: 11px;
      text-decoration: underline;
      text-underline-offset: 2px;
      opacity: 0.75;
    }

    .drawer__foot {
      padding: var(--space-4) var(--space-6) var(--space-6);
      border-top: 1px solid var(--color-ink);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .drawer__row {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.03em;
    }

    .drawer__row--discount {
      color: #546136;
    }

    .drawer__row--total {
      font-size: 14px;
      padding-top: 6px;
      margin-bottom: var(--space-2);
      border-top: 1px solid rgba(28, 27, 26, 0.2);
    }

    .drawer__primary-btn {
      width: 100%;
      padding: 14px 16px;
      background: var(--color-ink);
      color: var(--color-cream);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 12px;
      letter-spacing: 0.02em;
      cursor: pointer;
    }

    .drawer__primary-btn:hover:not(:disabled) {
      background: var(--color-tomato-deep);
      border-color: var(--color-tomato-deep);
    }

    .drawer__primary-btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .drawer__secondary-btn {
      width: 100%;
      padding: 12px 16px;
      background: transparent;
      color: var(--color-ink);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 11px;
      cursor: pointer;
    }

    .checkout-form {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .saved-addr-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .saved-addr-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .saved-addr-toggle {
      background: none;
      border: none;
      padding: 0;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: var(--color-tomato);
      cursor: pointer;
      text-decoration: underline;
    }

    .saved-addr-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .saved-addr-card {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      cursor: pointer;
      background: var(--color-cream);
      transition: background 150ms ease, box-shadow 150ms ease;
    }

    .saved-addr-card.is-selected {
      background: rgba(216, 57, 34, 0.08);
      box-shadow: 3px 3px 0 var(--color-ink);
    }

    .saved-addr-card__top {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .saved-addr-tag {
      font-size: 10px;
      padding: 2px 6px;
      border: 1px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .saved-addr-default {
      font-size: 10px;
      font-weight: 700;
      color: var(--color-olive);
      letter-spacing: 0.06em;
    }

    .saved-addr-del {
      margin-left: auto;
      background: none;
      border: none;
      font-size: 16px;
      line-height: 1;
      cursor: pointer;
      color: var(--color-ink);
      opacity: 0.6;
    }

    .saved-addr-del:hover {
      opacity: 1;
      color: var(--color-tomato);
    }

    .saved-addr-name {
      font-size: 13px;
      color: var(--color-ink);
    }

    .saved-addr-line {
      font-size: 12px;
      color: var(--color-ink-muted, #5c5852);
    }

    .save-addr-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 10px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: rgba(255, 255, 255, 0.45);
      font-size: 12px;
    }

    .save-addr-check {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: var(--color-ink);
      cursor: pointer;
    }

    .save-addr-check input[type='checkbox'] {
      width: 15px;
      height: 15px;
      accent-color: var(--color-tomato);
      cursor: pointer;
    }

    .save-addr-label {
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      color: var(--color-ink);
      padding: 4px 8px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }

    .back-link {
      align-self: flex-start;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-decoration: underline;
      cursor: pointer;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .field-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .field__label {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.04em;
    }

    .field input {
      width: 100%;
      padding: 10px 12px;
      background: var(--color-cream);
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      font-size: 13px;
      color: var(--color-ink);
    }

    .pay-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }

    .pay-pill {
      padding: 10px 8px;
      border: 1.5px solid var(--color-ink);
      border-radius: var(--radius-sm);
      background: var(--color-cream);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      text-align: center;
      cursor: pointer;
    }

    .pay-pill strong {
      font-size: 11px;
    }

    .pay-pill span {
      font-size: 9px;
      opacity: 0.78;
    }

    .pay-pill--active {
      background: var(--color-ink);
      color: var(--color-cream);
    }

    .form-error {
      font-size: 11px;
      font-weight: 700;
      color: #D83922;
    }

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .order-card {
      border: 1.5px solid var(--color-ink);
      background: var(--color-cream);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .order-card__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .order-card__id {
      font-size: 13px;
      font-weight: 800;
    }

    .order-card__badge {
      font-size: 9px;
      padding: 3px 7px;
      background: var(--color-sky);
      border: 1px solid var(--color-ink);
    }

    .order-card__meta,
    .order-card__addr {
      font-size: 11px;
      opacity: 0.85;
    }

    .order-card__items {
      margin: 6px 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 11px;
    }

    .order-card__item-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .order-card__mini-thumb {
      width: 38px;
      height: 38px;
      flex-shrink: 0;
      border: 1px solid var(--color-ink);
      background: var(--color-cream);
      padding: 2px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .order-card__total {
      display: flex;
      justify-content: space-between;
      padding-top: 8px;
      border-top: 1px solid rgba(28, 27, 26, 0.2);
      font-size: 12px;
    }
  `,
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly threshold = PROMO_THRESHOLD_INR;

  readonly view = signal<DrawerView>('bag');
  readonly latestOrder = signal<OrderRecord | null>(null);
  readonly formError = signal<string>('');
  readonly submitting = signal<boolean>(false);
  readonly paymentMethod = signal<PaymentMethod>('UPI');

  readonly paymentOptions: readonly { id: PaymentMethod; label: string; sub: string }[] = [
    { id: 'UPI', label: 'UPI / QR', sub: 'GPay · PhonePe' },
    { id: 'CARD', label: 'CARD', sub: 'Visa · RuPay' },
    { id: 'COD', label: 'COD', sub: 'Pay on Delivery' },
  ];

  fullName = '';
  phone = '';
  pincode = '';
  city = '';
  address = '';
  saveForFuture = true;
  addressLabel = 'Home';
  readonly selectedAddressId = signal<string | null>(null);
  readonly showNewAddressForm = signal<boolean>(false);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.cart.drawerOpen()) this.close();
  }

  close(): void {
    this.cart.closeDrawer();
  }

  proceedToCheckout(): void {
    if (!this.auth.isAuthenticated()) {
      this.cart.closeDrawer();
      void this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/product/offcut-01' },
      });
      return;
    }
    const currentUser = this.auth.user();
    if (currentUser) {
      if (!this.fullName) this.fullName = currentUser.name;
      if (!this.phone) this.phone = currentUser.phone;
    }
    this.formError.set('');
    this.view.set('checkout');
    void this.auth.loadAddresses().then((list) => {
      if (list.length > 0) {
        const def = list.find((a) => a.isDefault) ?? list[0];
        this.selectSavedAddress(def);
      } else {
        this.showNewAddressForm.set(true);
      }
    });
  }

  selectSavedAddress(addr: SavedAddress): void {
    this.selectedAddressId.set(addr.id);
    this.showNewAddressForm.set(false);
    this.fullName = addr.fullName;
    this.phone = addr.phone;
    this.pincode = addr.pincode;
    this.city = addr.city;
    this.address = addr.address;
  }

  toggleNewAddressForm(): void {
    const next = !this.showNewAddressForm();
    this.showNewAddressForm.set(next);
    if (next) {
      const currentUser = this.auth.user();
      this.fullName = currentUser?.name ?? '';
      this.phone = currentUser?.phone ?? '';
      this.pincode = '';
      this.city = '';
      this.address = '';
    } else if (this.auth.addresses().length > 0) {
      const def = this.auth.addresses().find((a) => a.isDefault) ?? this.auth.addresses()[0];
      this.selectSavedAddress(def);
    }
  }

  removeSavedAddress(addressId: string, event: Event): void {
    event.stopPropagation();
    void this.auth.deleteAddress(addressId).then((list) => {
      if (this.selectedAddressId() === addressId) {
        if (list.length > 0) {
          this.selectSavedAddress(list[0]);
        } else {
          this.selectedAddressId.set(null);
          this.showNewAddressForm.set(true);
        }
      }
    });
  }

  async submitOrder(): Promise<void> {
    const cleanPhone = this.phone.replace(/\D/g, '');
    const cleanPin = this.pincode.replace(/\D/g, '');
    if (!this.fullName.trim() || !this.city.trim() || !this.address.trim()) {
      this.formError.set('Please fill in your name, city, and delivery address.');
      return;
    }
    if (cleanPhone.length !== 10) {
      this.formError.set('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (cleanPin.length !== 6) {
      this.formError.set('Please enter a valid 6-digit Indian pincode.');
      return;
    }

    this.submitting.set(true);
    this.formError.set('');

    try {
      const order = await this.cart.placeOrder({
        fullName: this.fullName.trim(),
        phone: cleanPhone,
        pincode: cleanPin,
        city: this.city.trim(),
        address: this.address.trim(),
        paymentMethod: this.paymentMethod(),
      });

      if (this.saveForFuture && (this.showNewAddressForm() || this.auth.addresses().length === 0)) {
        void this.auth.saveAddress({
          label: this.addressLabel,
          fullName: this.fullName.trim(),
          phone: cleanPhone,
          pincode: cleanPin,
          city: this.city.trim(),
          address: this.address.trim(),
          isDefault: this.auth.addresses().length === 0,
        });
      }

      this.view.set('bag');
      this.cart.closeDrawer();
      void this.router.navigate(['/order-confirmed', order.orderId]);
    } catch (err: unknown) {
      const msg =
        (err as { error?: { detail?: string }; message?: string })?.error?.detail ||
        (err as { message?: string })?.message ||
        'Unable to place order right now. Check backend & MongoDB connection.';
      this.formError.set(msg);
    } finally {
      this.submitting.set(false);
    }
  }

  resetToBag(): void {
    this.view.set('bag');
    this.cart.closeDrawer();
  }

  goToAccountOrders(): void {
    this.view.set('bag');
    this.cart.closeDrawer();
    void this.router.navigate(['/account']);
  }
}
