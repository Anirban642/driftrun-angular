import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
}

export interface AuthResponse {
  readonly access_token: string;
  readonly token_type: string;
  readonly user: AuthUser;
}

export interface RegisterPayload {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly password: string;
}

export interface LoginPayload {
  readonly email: string;
  readonly password: string;
}

export interface SavedAddress {
  readonly id: string;
  readonly label: string;
  readonly fullName: string;
  readonly phone: string;
  readonly pincode: string;
  readonly city: string;
  readonly address: string;
  readonly isDefault: boolean;
}

export type NewSavedAddress = Omit<SavedAddress, 'id'>;

const TOKEN_STORAGE_KEY = 'driftrun_access_token_v1';
const USER_STORAGE_KEY = 'driftrun_user_v1';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly user = signal<AuthUser | null>(this.loadStoredUser());
  readonly token = signal<string | null>(this.loadStoredToken());

  readonly isAuthenticated = computed(() => Boolean(this.token() && this.user()));
  readonly firstName = computed(() => {
    const full = this.user()?.name?.trim() ?? '';
    return full ? full.split(/\s+/)[0] : '';
  });

  constructor() {
    if (this.token()) {
      void this.refreshProfile();
    }
  }

  async register(payload: RegisterPayload): Promise<AuthUser> {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, payload)
    );
    this.persistSession(res);
    return res.user;
  }

  async login(payload: LoginPayload): Promise<AuthUser> {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, payload)
    );
    this.persistSession(res);
    return res.user;
  }

  async refreshProfile(): Promise<void> {
    try {
      const me = await firstValueFrom(
        this.http.get<AuthUser>(`${environment.apiUrl}/auth/me`)
      );
      this.user.set(me);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(me));
      }
    } catch {
      this.logout();
    }
  }

  logout(): void {
    this.token.set(null);
    this.user.set(null);
    this.addresses.set([]);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  }

  readonly addresses = signal<SavedAddress[]>([]);

  async loadAddresses(): Promise<SavedAddress[]> {
    if (!this.isAuthenticated()) return [];
    try {
      const list = await firstValueFrom(
        this.http.get<SavedAddress[]>(`${environment.apiUrl}/auth/addresses`)
      );
      this.addresses.set(list);
      return list;
    } catch {
      return [];
    }
  }

  async saveAddress(payload: NewSavedAddress): Promise<SavedAddress[]> {
    const list = await firstValueFrom(
      this.http.post<SavedAddress[]>(`${environment.apiUrl}/auth/addresses`, payload)
    );
    this.addresses.set(list);
    return list;
  }

  async deleteAddress(addressId: string): Promise<SavedAddress[]> {
    const list = await firstValueFrom(
      this.http.delete<SavedAddress[]>(`${environment.apiUrl}/auth/addresses/${addressId}`)
    );
    this.addresses.set(list);
    return list;
  }

  async setDefaultAddress(addressId: string): Promise<SavedAddress[]> {
    const list = await firstValueFrom(
      this.http.patch<SavedAddress[]>(`${environment.apiUrl}/auth/addresses/${addressId}/default`, {})
    );
    this.addresses.set(list);
    return list;
  }

  private persistSession(res: AuthResponse): void {
    this.token.set(res.access_token);
    this.user.set(res.user);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, res.access_token);
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
    }
  }

  private loadStoredToken(): string | null {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  private loadStoredUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }
}
