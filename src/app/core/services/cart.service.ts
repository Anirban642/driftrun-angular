import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { TransitionService } from './transition.service';

export interface CartItem {
  readonly id: string;
  readonly productSlug: string;
  readonly productName: string;
  readonly colorwayName: string;
  readonly colorwayHex: string;
  readonly size: number;
  readonly price: number;
  readonly imageUrl: string;
  readonly quantity: number;
}

export type NewCartItem = Omit<CartItem, 'id' | 'quantity'>;

export type PaymentMethod = 'UPI' | 'CARD' | 'COD';

export interface ShippingDetails {
  readonly fullName: string;
  readonly phone: string;
  readonly pincode: string;
  readonly city: string;
  readonly address: string;
  readonly paymentMethod: PaymentMethod;
}

export interface OrderRecord {
  readonly orderId: string;
  readonly createdAt: string;
  readonly estimatedDelivery: string;
  readonly items: readonly CartItem[];
  readonly subtotal: number;
  readonly discount: number;
  readonly totalPaid: number;
  readonly shipping: ShippingDetails;
  readonly paymentStatus?: string;
  readonly orderStatus?: string;
  readonly razorpayOrderId?: string | null;
}

interface CheckoutApiResponse {
  readonly order: OrderRecord;
  readonly razorpay_key_id: string;
}

export const PROMO_THRESHOLD_INR = 2500;
export const PROMO_DISCOUNT_RATE = 0.5;

const BAG_STORAGE_KEY = 'driftrun_bag_v1';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly transition = inject(TransitionService);

  readonly items = signal<CartItem[]>(this.loadBag());
  readonly orders = signal<OrderRecord[]>([]);
  readonly drawerOpen = signal<boolean>(false);
  readonly loadingOrders = signal<boolean>(false);

  readonly totalCount = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  readonly qualifiesForPromo = computed(() => this.subtotal() >= PROMO_THRESHOLD_INR);

  readonly amountToPromo = computed(() =>
    Math.max(0, PROMO_THRESHOLD_INR - this.subtotal())
  );

  readonly discountAmount = computed(() =>
    this.qualifiesForPromo() ? Math.round(this.subtotal() * PROMO_DISCOUNT_RATE) : 0
  );

  readonly finalTotal = computed(() => this.subtotal() - this.discountAmount());

  constructor() {
    effect(() => {
      this.saveBag(this.items());
    });
    effect(() => {
      if (this.auth.isAuthenticated()) {
        void this.syncOrdersFromBackend();
      } else {
        this.orders.set([]);
      }
    });
  }

  openDrawer(): void {
    this.drawerOpen.set(true);
    if (this.auth.isAuthenticated()) {
      void this.syncOrdersFromBackend();
    }
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  addItem(entry: NewCartItem): void {
    const id = `${entry.productSlug}::${entry.colorwayName}::${entry.size}`;
    this.items.update((list) => {
      const idx = list.findIndex((i) => i.id === id);
      if (idx === -1) {
        return [...list, { ...entry, id, quantity: 1 }];
      }
      const next = [...list];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
      return next;
    });
    const sizeLabel = entry.size > 0 ? ` (US ${entry.size})` : '';
    this.toast.show(`Added ${entry.productName}${sizeLabel} to bag.`);
  }

  updateQuantity(id: string, delta: number): void {
    const target = this.items().find((i) => i.id === id);
    this.items.update((list) =>
      list
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
    if (target) {
      if (target.quantity + delta <= 0) {
        this.toast.show(`Removed ${target.productName} from bag.`);
      } else {
        this.toast.show(`Updated ${target.productName} quantity to ${target.quantity + delta}.`);
      }
    }
  }

  removeItem(id: string): void {
    const target = this.items().find((i) => i.id === id);
    this.items.update((list) => list.filter((item) => item.id !== id));
    if (target) {
      this.toast.show(`Removed ${target.productName} from bag.`);
    }
  }

  async syncOrdersFromBackend(): Promise<void> {
    if (!this.auth.isAuthenticated()) return;
    this.loadingOrders.set(true);
    try {
      const remoteOrders = await firstValueFrom(
        this.http.get<OrderRecord[]>(`${environment.apiUrl}/orders/my`)
      );
      this.orders.set(remoteOrders);
    } catch {
      // Keep current list if backend is temporarily unreachable
    } finally {
      this.loadingOrders.set(false);
    }
  }

  async placeOrder(shipping: ShippingDetails): Promise<OrderRecord> {
    const payload = {
      items: this.items().map(({ id: _id, ...rest }) => rest),
      shipping,
    };

    const res = await firstValueFrom(
      this.http.post<CheckoutApiResponse>(`${environment.apiUrl}/orders/checkout`, payload)
    );

    let createdOrder = res.order;

    if (
      shipping.paymentMethod !== 'COD' &&
      createdOrder.razorpayOrderId &&
      res.razorpay_key_id &&
      !res.razorpay_key_id.endsWith('placeholder')
    ) {
      await this.launchRazorpayCheckout(createdOrder, res.razorpay_key_id);
      createdOrder = {
        ...createdOrder,
        paymentStatus: 'PAID',
        orderStatus: 'CONFIRMED',
      };
    }

    this.orders.update((prev) => [createdOrder, ...prev]);
    this.items.set([]);
    return createdOrder;
  }

  async cancelOrder(orderId: string): Promise<OrderRecord> {
    const updated = await firstValueFrom(
      this.http.patch<OrderRecord>(`${environment.apiUrl}/orders/${orderId}/cancel`, {})
    );
    this.orders.update((list) =>
      list.map((o) => (o.orderId === orderId ? updated : o))
    );
    return updated;
  }

  private async launchRazorpayCheckout(order: OrderRecord, keyId: string): Promise<void> {
    await this.ensureRazorpayScript();
    const RazorpayCtor = (
      window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }
    ).Razorpay;
    if (!RazorpayCtor) {
      throw new Error('Razorpay SDK failed to load.');
    }

    await new Promise<void>((resolve, reject) => {
      const rzp = new RazorpayCtor({
        key: keyId,
        amount: order.totalPaid * 100,
        currency: 'INR',
        name: 'DRIFTRUN',
        description: `Order ${order.orderId}`,
        order_id: order.razorpayOrderId,
        prefill: {
          name: order.shipping.fullName,
          email: this.auth.user()?.email ?? '',
          contact: order.shipping.phone,
        },
        theme: { color: '#D83922' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            this.transition.showLoading('VERIFYING PAYMENT...');
            await firstValueFrom(
              this.http.post(`${environment.apiUrl}/orders/verify-payment`, {
                order_id: order.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              })
            );
            resolve();
          } catch (err) {
            reject(err);
          } finally {
            this.transition.hideLoading();
          }
        },
        modal: {
          ondismiss: () => reject(new Error('Payment window closed before completion.')),
        },
      });
      rzp.open();
    });
  }

  private ensureRazorpayScript(): Promise<void> {
    if (typeof window === 'undefined') return Promise.resolve();
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Unable to load Razorpay Checkout'));
      document.body.appendChild(script);
    });
  }

  private loadBag(): CartItem[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private saveBag(items: CartItem[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }
}
