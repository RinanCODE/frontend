import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <h1>E-Certificate System</h1>
        <h2>{{ isLoginMode ? 'Login' : 'Register' }}</h2>
        
        <form (ngSubmit)="onSubmit()" #loginForm="ngForm" autocomplete="on">
          <div *ngIf="!isLoginMode" class="form-group">
            <label for="name">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              [(ngModel)]="name"
              required
              autocomplete="name">
          </div>
          
          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              [(ngModel)]="email"
              required
              [attr.autocomplete]="isLoginMode ? 'email' : 'new-email'">
          </div>
          
          <div class="form-group">
            <label for="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              [(ngModel)]="password"
              required
              [attr.autocomplete]="isLoginMode ? 'current-password' : 'new-password'">
          </div>
          
          <div *ngIf="!isLoginMode" class="form-group">
            <label for="password_confirmation">Confirm Password</label>
            <input
              type="password"
              id="password_confirmation"
              name="password_confirmation"
              [(ngModel)]="passwordConfirmation"
              required
              autocomplete="new-password">
          </div>
          
          <div *ngIf="error" class="error-message">
            {{ error }}
          </div>
          
          <button type="submit" [disabled]="loading || !loginForm.valid">
            {{ loading ? 'Please wait...' : (isLoginMode ? 'Login' : 'Register') }}
          </button>
        </form>
        
        <p class="toggle-mode">
          {{ isLoginMode ? "Don't have an account?" : "Already have an account?" }}
          <a (click)="toggleMode()">{{ isLoginMode ? 'Register' : 'Login' }}</a>
        </p>
        
        <p *ngIf="isLoginMode" class="forgot-password">
          <a routerLink="/forgot-password">Forgot Password?</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    
    .login-card {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      width: 100%;
      max-width: 400px;
    }
    
    h1 {
      text-align: center;
      color: #667eea;
      margin-bottom: 10px;
    }
    
    h2 {
      text-align: center;
      color: #333;
      margin-bottom: 30px;
    }
    
    .form-group {
      margin-bottom: 20px;
    }
    
    label {
      display: block;
      margin-bottom: 5px;
      color: #555;
      font-weight: 500;
    }
    
    input {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 16px;
      box-sizing: border-box;
    }
    
    input:focus {
      outline: none;
      border-color: #667eea;
    }
    
    button {
      width: 100%;
      padding: 12px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 5px;
      font-size: 16px;
      cursor: pointer;
      margin-top: 10px;
    }
    
    button:hover:not(:disabled) {
      background: #5568d3;
    }
    
    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .error-message {
      color: #e74c3c;
      margin-bottom: 15px;
      padding: 10px;
      background: #ffeaea;
      border-radius: 5px;
    }
    
    .toggle-mode {
      text-align: center;
      margin-top: 20px;
      color: #666;
    }
    
    .toggle-mode a {
      color: #667eea;
      cursor: pointer;
      text-decoration: underline;
    }
    
    .forgot-password {
      text-align: center;
      margin-top: 15px;
    }
    
    .forgot-password a {
      color: #667eea;
      cursor: pointer;
      text-decoration: none;
      font-size: 14px;
    }
    
    .forgot-password a:hover {
      text-decoration: underline;
    }
    
    .back-btn {
      background: none;
      border: none;
      color: #667eea;
      cursor: pointer;
      margin-bottom: 20px;
      font-size: 14px;
      padding: 5px 0;
    }
    
    .back-btn:hover {
      text-decoration: underline;
    }
  `]
})
export class LoginComponent {
  isLoginMode = true;
  name = '';
  email = '';
  password = '';
  passwordConfirmation = '';
  loading = false;
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  goBack(): void {
    this.router.navigate(['/']);
  }

  toggleMode(): void {
    this.isLoginMode = !this.isLoginMode;
    this.error = '';
    this.name = '';
    this.email = '';
    this.password = '';
    this.passwordConfirmation = '';
  }

  onSubmit(): void {
    this.error = '';
    this.loading = true;

    if (this.isLoginMode) {
      this.authService.login(this.email, this.password).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.error = error.error?.message || 'Login failed. Please check your credentials.';
          this.loading = false;
        }
      });
    } else {
      if (this.password !== this.passwordConfirmation) {
        this.error = 'Passwords do not match';
        this.loading = false;
        return;
      }

      this.authService.register(this.name, this.email, this.password, this.passwordConfirmation).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.error = error.error?.message || 'Registration failed. Please try again.';
          this.loading = false;
        }
      });
    }
  }
}

