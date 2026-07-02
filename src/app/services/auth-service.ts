import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, of, tap } from 'rxjs';
import { ACCESS_TOKEN_KEY, API_BASE_URL, REFRESH_TOKEN_KEY } from '../auth/auth.constants';
import { LoginRequest, LoginResponse, UserProfile } from '../models/store.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly accessToken = signal<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY));
  private readonly profile = signal<UserProfile | null>(null);

  readonly isAuthenticated = computed(() => !!this.accessToken());
  readonly currentUser = this.profile.asReadonly();

  login(credentials: LoginRequest) {
    return this.http.post<LoginResponse>(`${API_BASE_URL}/auth/login`, credentials).pipe(
      tap((response) => this.storeTokens(response)),
      map(() => true),
      catchError(() => of(false)),
    );
  }

  loadProfile() {
    return this.http.get<UserProfile>(`${API_BASE_URL}/auth/profile`).pipe(
      tap((profile) => this.profile.set(profile)),
      catchError(() => of(null)),
    );
  }

  logout(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    this.accessToken.set(null);
    this.profile.set(null);
    void this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.accessToken();
  }

  private storeTokens(response: LoginResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, response.access_token);
    localStorage.setItem(REFRESH_TOKEN_KEY, response.refresh_token);
    this.accessToken.set(response.access_token);
  }
}
