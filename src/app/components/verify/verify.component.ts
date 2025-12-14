import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, VerificationResult } from '../../services/api.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-verify',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="verify-container">
      <div class="verify-card">
        <h1>Certificate Verification</h1>
        <p class="subtitle">Verify the authenticity of a certificate by entering the Certificate ID or scanning the QR code</p>
        
        <form (ngSubmit)="verifyCertificate()" class="verify-form">
          <div class="form-group">
            <label for="certificateId">Certificate ID</label>
            <input 
              type="text" 
              id="certificateId" 
              name="certificateId" 
              [(ngModel)]="certificateId" 
              placeholder="Enter Certificate ID (e.g., CERT-XXXXXXXXXXXX)"
              required>
          </div>
          <button type="submit" [disabled]="loading || !certificateId">
            {{ loading ? 'Verifying...' : 'Verify Certificate' }}
          </button>
        </form>

        <div *ngIf="verificationResult" class="verification-result">
          <div *ngIf="verificationResult.valid" class="result-valid">
            <div class="result-icon">✓</div>
            <h2>Certificate is Valid</h2>
            <div class="certificate-details" *ngIf="verificationResult.certificate">
              <div class="detail-row">
                <span class="label">Certificate ID:</span>
                <span class="value">{{ verificationResult.certificate.certificate_id }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Participant Name:</span>
                <span class="value">{{ verificationResult.certificate.participant_name }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Event Name:</span>
                <span class="value">{{ verificationResult.certificate.event_name }}</span>
              </div>
              <div class="detail-row" *ngIf="verificationResult.certificate.event_date">
                <span class="label">Event Date:</span>
                <span class="value">{{ formatDate(verificationResult.certificate.event_date) }}</span>
              </div>
              <div class="detail-row" *ngIf="verificationResult.certificate.location">
                <span class="label">Location:</span>
                <span class="value">{{ verificationResult.certificate.location }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Issued Date:</span>
                <span class="value">{{ formatDate(verificationResult.certificate.issued_date) }}</span>
              </div>
            </div>
          </div>
          
          <div *ngIf="!verificationResult.valid" class="result-invalid">
            <div class="result-icon">✗</div>
            <h2>Certificate Not Valid</h2>
            <p>{{ verificationResult.message }}</p>
            <div class="certificate-details" *ngIf="verificationResult.certificate">
              <div class="detail-row">
                <span class="label">Certificate ID:</span>
                <span class="value">{{ verificationResult.certificate.certificate_id }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Participant Name:</span>
                <span class="value">{{ verificationResult.certificate.participant_name }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Event Name:</span>
                <span class="value">{{ verificationResult.certificate.event_name }}</span>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="error" class="error-message">
          {{ error }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .verify-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    
    .verify-card {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      width: 100%;
      max-width: 600px;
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
    }
    
    .verify-form {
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
    }
    
    button:hover:not(:disabled) {
      background: #5568d3;
    }
    
    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .verification-result {
      margin-top: 30px;
      padding: 20px;
      border-radius: 8px;
    }
    
    .result-valid {
      background: #d4edda;
      border: 2px solid #28a745;
    }
    
    .result-invalid {
      background: #f8d7da;
      border: 2px solid #dc3545;
    }
    
    .result-icon {
      font-size: 48px;
      text-align: center;
      margin-bottom: 15px;
    }
    
    .result-valid .result-icon {
      color: #28a745;
    }
    
    .result-invalid .result-icon {
      color: #dc3545;
    }
    
    .verification-result h2 {
      text-align: center;
      margin-bottom: 20px;
    }
    
    .certificate-details {
      background: white;
      padding: 20px;
      border-radius: 5px;
      margin-top: 15px;
    }
    
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }
    
    .detail-row:last-child {
      border-bottom: none;
    }
    
    .label {
      font-weight: 600;
      color: #555;
    }
    
    .value {
      color: #333;
    }
    
    .error-message {
      color: #e74c3c;
      padding: 15px;
      background: #ffeaea;
      border-radius: 5px;
      margin-top: 20px;
    }
  `]
})
export class VerifyComponent implements OnInit {
  certificateId = '';
  loading = false;
  verificationResult: VerificationResult | null = null;
  error = '';

  constructor(private apiService: ApiService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const code = this.route.snapshot.queryParamMap.get('code');
    if (code) {
      this.certificateId = code;
      this.verifyCertificate();
    }
  }

  verifyCertificate(): void {
    if (!this.certificateId.trim()) {
      return;
    }

    this.loading = true;
    this.error = '';
    this.verificationResult = null;

    // Clean the certificate ID (remove spaces only, keep case sensitive)
    const cleanId = this.certificateId.trim();

    this.apiService.verifyCertificate(cleanId).subscribe({
      next: (result) => {
        this.verificationResult = result;
        this.loading = false;
      },
      error: (error) => {
        this.error = error.error?.message || 'Error verifying certificate. Please check the Certificate ID and try again.';
        this.loading = false;
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}

