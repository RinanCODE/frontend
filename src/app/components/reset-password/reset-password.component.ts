import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="reset-password-container">
      <div class="reset-password-card">
        <h1>Reset Password</h1>
        <p class="subtitle">Enter your new password below.</p>
        
        <form (ngSubmit)="onSubmit()" #resetPasswordForm="ngForm" autocomplete="on">
          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              [(ngModel)]="email"
              required
              #emailInput="ngModel"
              [readonly]="true"
              autocomplete="email">
          </div>
          
          <div class="form-group">
            <label for="password">New Password</label>
            <input
              type="password"
              id="password"
              name="password"
              [(ngModel)]="password"
              required 
              minlength="8"
              #passwordInput="ngModel"
              autocomplete="new-password">
            <span *ngIf="passwordInput.invalid && passwordInput.touched" class="warning-text">
              ⚠ Password must be at least 8 characters
            </span>
          </div>
          
          <div class="form-group">
            <label for="password_confirmation">Confirm New Password</label>
            <input
              type="password"
              id="password_confirmation"
              name="password_confirmation" 
              [(ngModel)]="passwordConfirmation"
              required
              #passwordConfirmationInput="ngModel"
              autocomplete="new-password">
            <span *ngIf="passwordConfirmationInput.invalid && passwordConfirmationInput.touched" class="warning-text">
              ⚠ Please confirm your password
            </span>
            <span *ngIf="password !== passwordConfirmation && passwordConfirmation" class="warning-text">
              ⚠ Passwords do not match
            </span>
          </div>
          
          <div *ngIf="error" class="error-message">
            {{ error }}
          </div>
          
          <div *ngIf="success" class="success-message">
            {{ success }}
            <p class="redirect-info">Redirecting to login page...</p>
          </div>
          
          <button type="submit" [disabled]="loading || !resetPasswordForm.valid || password !== passwordConfirmation">
            {{ loading ? 'Resetting...' : 'Reset Password' }}
          </button>
        </form>
        
        <p class="back-to-login">
          <a routerLink="/login">Back to Login</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .reset-password-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    
    .reset-password-card {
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
    
    input[readonly] {
      background: #f5f5f5;
      cursor: not-allowed;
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
    
    .redirect-info {
      margin-top: 10px;
      font-size: 14px;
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
export class ResetPasswordComponent implements OnInit {
  email = '';
  token = '';
  password = '';
  passwordConfirmation = '';
  loading = false;
  error = '';
  success = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    this.email = this.route.snapshot.queryParamMap.get('email') || '';

    if (!this.token || !this.email) {
      this.error = 'Invalid reset link. Please request a new password reset.';
    }
  }

  goBack(): void {
    this.router.navigate(['/login']);
  }

  onSubmit(): void {
    if (this.password !== this.passwordConfirmation) {
      this.error = 'Passwords do not match';
      return;
    }

    this.error = '';
    this.success = '';
    this.loading = true;

    this.authService.resetPassword(this.email, this.token, this.password, this.passwordConfirmation).subscribe({
      next: (response) => {
        this.success = response.message || 'Password has been reset successfully.';
        this.loading = false;
        // Redirect to login after 3 seconds
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
      },
      error: (error) => {
        this.error = error.error?.message || 'Failed to reset password. The link may have expired.';
        this.loading = false;
      }
    });
  }
}

