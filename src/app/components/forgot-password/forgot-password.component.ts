import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="forgot-password-container">
      <div class="forgot-password-card">
        <h1>Forgot Password</h1>
        <p class="subtitle">Enter your email address and we'll send you a link to reset your password.</p>
        
        <form (ngSubmit)="onSubmit()" #forgotPasswordForm="ngForm" autocomplete="on">
          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              [(ngModel)]="email"
              required
              #emailInput="ngModel"
              autocomplete="email">
            <span *ngIf="emailInput.invalid && emailInput.touched" class="warning-text">⚠ Email is required</span>
          </div>
          
          <div *ngIf="error" class="error-message">
            {{ error }}
          </div>
          
          <div *ngIf="success" class="success-message">
            {{ success }}
            <div *ngIf="resetUrl" class="reset-url-info">
              <p><strong>Development Mode:</strong> Click the link below to reset your password:</p>
              <a [href]="resetUrl" target="_blank">{{ resetUrl }}</a>
            </div>
          </div>
          
          <button type="submit" [disabled]="loading || !forgotPasswordForm.valid">
            {{ loading ? 'Sending...' : 'Send Reset Link' }}
          </button>
        </form>
        
        <p class="back-to-login">
          Remember your password? <a routerLink="/login">Back to Login</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .forgot-password-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    
    .forgot-password-card {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      width: 100%;
      max-width: 400px;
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
    
    h1 {
      text-align: center;
      color: #667eea;
      margin-bottom: 10px;
    }
    
    .subtitle {
      text-align: center;
      color: #666;
      margin-bottom: 30px;
      font-size: 14px;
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
    
    .success-message {
      color: #155724;
      margin-bottom: 15px;
      padding: 10px;
      background: #d4edda;
      border-radius: 5px;
    }
    
    .reset-url-info {
      margin-top: 15px;
      padding: 10px;
      background: #fff3cd;
      border-radius: 5px;
      font-size: 12px;
    }
    
    .reset-url-info a {
      color: #667eea;
      word-break: break-all;
    }
    
    .warning-text {
      color: #e74c3c;
      font-size: 12px;
      display: block;
      margin-top: 5px;
    }
    
    .back-to-login {
      text-align: center;
      margin-top: 20px;
      color: #666;
    }
    
    .back-to-login a {
      color: #667eea;
      cursor: pointer;
      text-decoration: underline;
    }
  `]
})
export class ForgotPasswordComponent {
  email = '';
  loading = false;
  error = '';
  success = '';
  resetUrl = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  goBack(): void {
    this.router.navigate(['/login']);
  }

  onSubmit(): void {
    this.error = '';
    this.success = '';
    this.resetUrl = '';
    this.loading = true;

    this.authService.forgotPassword(this.email).subscribe({
      next: (response) => {
        this.success = response.message || 'Password reset link has been sent to your email.';
        // In development, show the reset URL
        if (response.reset_url) {
          this.resetUrl = response.reset_url;
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = error.error?.message || 'Failed to send reset link. Please try again.';
        this.loading = false;
      }
    });
  }
}

