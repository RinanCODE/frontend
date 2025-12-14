import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="landing-container">
      <div class="landing-card">
        <h1>E-Certificate System</h1>
        <p class="subtitle">Welcome! Choose an option to continue.</p>
        <div class="actions">
          <a routerLink="/login" class="btn btn-primary">Login / Register</a>
          <a routerLink="/verify" class="btn btn-success">Verify Certificate</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .landing-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    .landing-card {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      width: 100%;
      max-width: 520px;
      text-align: center;
    }
    h1 {
      color: #667eea;
      margin-bottom: 10px;
    }
    .subtitle {
      color: #666;
      margin-bottom: 30px;
    }
    .actions {
      display: flex;
      gap: 16px;
      justify-content: center;
    }
    .btn {
      padding: 12px 18px;
      border-radius: 6px;
      text-decoration: none;
      color: white;
      display: inline-block;
      min-width: 180px;
    }
    .btn.primary { background: #667eea; }
    .btn.secondary { background: #27ae60; }
    .btn:hover { opacity: 0.9; }
  `]
})
export class LandingComponent {}
