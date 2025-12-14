import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {
    this.checkAuthStatus();
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  private checkAuthStatus(): void {
    if (this.hasToken()) {
      this.apiService.getUser().subscribe({
        next: () => this.isAuthenticatedSubject.next(true),
        error: () => this.logout()
      });
    }
  }

  login(email: string, password: string): Observable<any> {
    return new Observable(observer => {
      this.apiService.login(email, password).subscribe({
        next: (response) => {
          localStorage.setItem('auth_token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          this.isAuthenticatedSubject.next(true);
          observer.next(response);
          observer.complete();
        },
        error: (error) => {
          observer.error(error);
        }
      });
    });
  }

  register(name: string, email: string, password: string, password_confirmation: string): Observable<any> {
    return new Observable(observer => {
      this.apiService.register(name, email, password, password_confirmation).subscribe({
        next: (response) => {
          localStorage.setItem('auth_token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          this.isAuthenticatedSubject.next(true);
          observer.next(response);
          observer.complete();
        },
        error: (error) => {
          observer.error(error);
        }
      });
    });
  }

  logout(): void {
    this.apiService.logout().subscribe({
      next: () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        this.isAuthenticatedSubject.next(false);
        this.router.navigate(['/login']);
      },
      error: () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        this.isAuthenticatedSubject.next(false);
        this.router.navigate(['/login']);
      }
    });
  }

  getCurrentUser(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return this.hasToken();
  }

  forgotPassword(email: string): Observable<any> {
    return this.apiService.forgotPassword(email);
  }

  resetPassword(email: string, token: string, password: string, password_confirmation: string): Observable<any> {
    return this.apiService.resetPassword(email, token, password, password_confirmation);
  }
}

