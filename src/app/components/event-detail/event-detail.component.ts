import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ApiService, Event, Participant, Certificate, CertificateTemplate } from '../../services/api.service';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="event-detail-container">
      <header class="detail-header">
        <button (click)="goBack()" class="back-btn">← Back to Dashboard</button>
        <h1>{{ event?.name }}</h1>
      </header>

      <div class="detail-content">
        <div class="tabs">
          <button [class.active]="activeTab === 'participants'" (click)="activeTab = 'participants'">
            Participants ({{ participants.length }})
          </button>
          <button [class.active]="activeTab === 'certificates'" (click)="activeTab = 'certificates'">
            Certificates ({{ certificates.length }})
          </button>
        </div>

        <!-- Participants Tab -->
        <div *ngIf="activeTab === 'participants'" class="tab-content">
          <div class="section-actions">
            <button (click)="showAddParticipantModal = true" class="btn btn-primary">Add Participant</button>
            <button (click)="fileInput.click()" class="btn btn-secondary">Upload CSV</button>
            <input #fileInput type="file" accept=".csv" (change)="onFileSelected($event)" style="display: none;">
            <select class="template-select" [(ngModel)]="selectedTemplateId" (change)="onTemplateChange()">
              <option [ngValue]="null">Select Template</option>
              <option *ngFor="let t of templates" [ngValue]="t.id">
                {{ t.name }}
              </option>
            </select>
            <button (click)="generateAllCertificates()" class="btn btn-success" [disabled]="participants.length === 0 || certificates.length === participants.length || generatingAll">
              {{ generatingAll ? 'Generating...' : 'Generate All Certificates' }}
            </button>
          </div>

          <div *ngIf="csvUploading" class="info-message">Uploading CSV...</div>
          <div *ngIf="csvResult" class="success-message">
            {{ csvResult.message }} - Imported: {{ csvResult.imported }}
          </div>

          <div class="table-container">
            <div class="bulk-actions" *ngIf="selectedParticipants.length > 0">
              <span>{{ selectedParticipants.length }} participant(s) selected</span>
              <button (click)="bulkDelete()" class="btn btn-danger">Delete Selected</button>
            </div>
            <table>
              <thead>
                <tr>
                  <th>
                    <input type="checkbox" [checked]="isAllSelected()" (change)="toggleSelectAll()">
                  </th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Certificate</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let participant of participants">
                  <td>
                    <input type="checkbox" [checked]="isSelected(participant.id)" (change)="toggleSelection(participant.id)">
                  </td>
                  <td>{{ participant.name }}</td>
                  <td>{{ participant.email || '-' }}</td>
                  <td>{{ participant.phone || '-' }}</td>
                  <td>
                    <span *ngIf="hasCertificate(participant.id)" class="badge success">Generated</span>
                    <span *ngIf="!hasCertificate(participant.id)" class="badge warning">Not Generated</span>
                  </td>
                  <td>
                    <button *ngIf="!hasCertificate(participant.id)" (click)="generateCertificate(participant.id)" class="btn btn-small" [disabled]="isGenerating(participant.id)">
                      {{ isGenerating(participant.id) ? 'Generating...' : 'Generate' }}
                    </button>
                    <button *ngIf="hasCertificate(participant.id)" (click)="downloadCertificate(participant.id)" class="btn btn-small">
                      Download
                    </button>
                    <button (click)="deleteParticipant(participant.id)" class="btn btn-small btn-danger">Delete</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Certificates Tab -->
        <div *ngIf="activeTab === 'certificates'" class="tab-content">
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Participant</th>
                  <th>Issued Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let cert of certificates">
                  <td>{{ cert.certificate_id }}</td>
                  <td>{{ getParticipantName(cert.participant_id) }}</td>
                  <td>{{ formatDate(cert.issued_date) }}</td>
                  <td>
                    <span [class]="'badge ' + (cert.is_valid ? 'success' : 'danger')">
                      {{ cert.is_valid ? 'Valid' : 'Invalid' }}
                    </span>
                  </td>
                  <td>
                    <button (click)="downloadCertificateById(cert.id)" class="btn btn-small">Download</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Participant Modal -->
    <div *ngIf="showAddParticipantModal" class="modal-overlay" (click)="closeParticipantModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Add Participant</h2>
        <form (ngSubmit)="addParticipant()" #participantForm="ngForm">
          <div class="form-group">
            <label>Name *</label>
            <input type="text" [(ngModel)]="newParticipant.name" name="name" required #nameInput="ngModel">
            <span *ngIf="nameInput.invalid && nameInput.touched" class="warning-text">⚠ Name is required</span>
          </div>
          <div class="form-group">
            <label>Email *</label>
            <input type="email" [(ngModel)]="newParticipant.email" name="email" required #emailInput="ngModel" [pattern]="emailPattern">
            <span *ngIf="emailInput.invalid && emailInput.touched" class="warning-text">⚠ Email is required and must be valid</span>
          </div>
          <div class="form-group">
            <label>Phone * (at least 11 digits, numbers only)</label>
            <input type="text" [(ngModel)]="newParticipant.phone" name="phone" required #phoneInput="ngModel" 
                   (input)="onPhoneInput($event)" [pattern]="phonePattern" minlength="11">
            <span *ngIf="phoneInput.invalid && phoneInput.touched" class="warning-text">⚠ Phone number is required, must be at least 11 digits and contain only numbers</span>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeParticipantModal()">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="loading || !participantForm.valid">{{ loading ? 'Adding...' : 'Add Participant' }}</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .event-detail-container {
      min-height: 100vh;
      background: #f5f5f5;
    }
    
    .detail-header {
      background: white;
      padding: 20px 40px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .back-btn {
      background: none;
      border: none;
      color: #667eea;
      cursor: pointer;
      margin-bottom: 10px;
    }
    
    .detail-content {
      padding: 40px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }
    
    .tabs button {
      padding: 10px 20px;
      border: none;
      background: #e0e0e0;
      cursor: pointer;
      border-radius: 5px 5px 0 0;
    }
    
    .tabs button.active {
      background: white;
      border-bottom: 2px solid #667eea;
    }
    
    .tab-content {
      background: white;
      padding: 20px;
      border-radius: 0 8px 8px 8px;
    }
    
    .section-actions {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }
    
    .btn-primary, .btn-secondary, .btn-success {
      padding: 10px 20px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      color: white;
    }
    
    .btn-primary { background: #667eea; }
    .btn-secondary { background: #95a5a6; }
    .btn-success { background: #27ae60; }
    
    .table-container {
      overflow-x: auto;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
    }
    
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #ddd;
    }
    
    th {
      background: #f8f9fa;
      font-weight: 600;
    }
    
    .badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
    }
    
    .badge.success { background: #d4edda; color: #155724; }
    .badge.warning { background: #fff3cd; color: #856404; }
    .badge.danger { background: #f8d7da; color: #721c24; }
    
    .btn-small {
      padding: 5px 10px;
      margin-right: 5px;
      border: none;
      border-radius: 3px;
      cursor: pointer;
      background: #667eea;
      color: white;
      font-size: 12px;
    }
    
    .btn-danger {
      background: #e74c3c;
    }
    
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    
    .modal-content {
      background: white;
      padding: 30px;
      border-radius: 8px;
      width: 90%;
      max-width: 500px;
    }
    
    .form-group {
      margin-bottom: 15px;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
    }
    
    .form-group input {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 5px;
      box-sizing: border-box;
    }
    
    .modal-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 20px;
    }
    
    .modal-actions button {
      padding: 10px 20px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
    }
    
    .modal-actions button[type="submit"] {
      background: #667eea;
      color: white;
    }
    
    .info-message, .success-message {
      padding: 10px;
      margin-bottom: 15px;
      border-radius: 5px;
    }
    
    .info-message {
      background: #d1ecf1;
      color: #0c5460;
    }
    
    .success-message {
      background: #d4edda;
      color: #155724;
    }
    
    .bulk-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px;
      background: #fff3cd;
      border-radius: 5px;
      margin-bottom: 10px;
    }
    
    .template-select {
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
    }
    
    .warning-text {
      color: #e74c3c;
      font-size: 12px;
      display: block;
      margin-top: 5px;
    }
    
    th input[type="checkbox"], td input[type="checkbox"] {
      cursor: pointer;
    }
  `]
})
export class EventDetailComponent implements OnInit {
  eventId!: number;
  event: Event | null = null;
  participants: Participant[] = [];
  certificates: Certificate[] = [];
  templates: CertificateTemplate[] = [];
  selectedTemplateId: number | null = null;
  activeTab = 'participants';
  showAddParticipantModal = false;
  loading = false;
  csvUploading = false;
  csvResult: any = null;
  generatingAll = false;
  private generatingMap: { [participantId: number]: boolean } = {};
  selectedParticipants: number[] = [];
  emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  phonePattern = /^[0-9]{11,}$/;
  newParticipant: Partial<Participant> = {
    name: '',
    email: '',
    phone: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.eventId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadEvent();
    this.loadParticipants();
    this.loadCertificates();
    this.loadTemplates();
  }

  loadEvent(): void {
    this.apiService.getEvent(this.eventId).subscribe({
      next: (event) => {
        this.event = event;
        this.selectedTemplateId = (event as any).template_id ?? null;
        if (event.participants) {
          this.participants = event.participants as any;
        }
        if (event.certificates) {
          this.certificates = event.certificates as any;
        }
      },
      error: (error) => {
        console.error('Error loading event:', error);
      }
    });
  }

  loadParticipants(): void {
    this.apiService.getParticipants(this.eventId).subscribe({
      next: (participants) => {
        this.participants = participants;
      },
      error: (error) => {
        console.error('Error loading participants:', error);
      }
    });
  }

  loadCertificates(): void {
    if (this.event) {
      this.loadEvent();
    }
  }

  loadTemplates(): void {
    this.apiService.getTemplates().subscribe({
      next: (templates) => {
        this.templates = templates;
      },
      error: (error) => {
        console.error('Error loading templates:', error);
      }
    });
  }

  onPhoneInput(event: any): void {
    // Only allow numbers
    let value = event.target.value.replace(/[^0-9]/g, '');
    this.newParticipant.phone = value;
    event.target.value = value;
  }

  addParticipant(): void {
    if (!this.newParticipant.name || !this.newParticipant.email || !this.newParticipant.phone) {
      return;
    }
    
    // Validate phone number
    if (!this.phonePattern.test(this.newParticipant.phone || '')) {
      return;
    }
    
    this.loading = true;
    this.apiService.createParticipant(this.eventId, this.newParticipant).subscribe({
      next: () => {
        this.loadParticipants();
        this.closeParticipantModal();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error adding participant:', error);
        alert(error.error?.message || 'Failed to add participant. Please check all required fields.');
        this.loading = false;
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.csvUploading = true;
      this.csvResult = null;
      this.apiService.uploadCsv(this.eventId, file).subscribe({
        next: (result) => {
          this.csvResult = result;
          this.csvUploading = false;
          this.loadParticipants();
        },
        error: (error) => {
          this.csvResult = { message: 'Upload failed', imported: 0 };
          this.csvUploading = false;
        }
      });
    }
  }

  onTemplateChange(): void {
    if (!this.event) { return; }
    const newId = this.selectedTemplateId as any;
    this.apiService.updateEvent(this.event.id, { template_id: newId }).subscribe({
      next: (updated) => {
        this.event = updated;
      },
      error: (error) => {
        console.error('Error updating event template:', error);
        alert('Failed to save selected template to the event.');
      }
    });
  }

  generateCertificate(participantId: number): void {
    this.generatingMap[participantId] = true;
    const templateId = this.selectedTemplateId || undefined;
    this.apiService.generateCertificateForParticipantWithTemplate(participantId, templateId).subscribe({
      next: () => {
        this.loadCertificates();
        this.loadParticipants();
        this.generatingMap[participantId] = false;
      },
      error: (error) => {
        console.error('Error generating certificate:', error);
        this.generatingMap[participantId] = false;
        alert('Failed to generate certificate. Please ensure you are logged in and the server is running.');
      }
    });
  }

  generateAllCertificates(): void {
    if (confirm('Generate certificates for all participants without certificates?')) {
      this.generatingAll = true;
      const templateId = this.selectedTemplateId || undefined;
      this.apiService.generateCertificatesForEventWithTemplate(this.eventId, templateId).subscribe({
        next: (result) => {
          alert(`Generated ${result.count} certificates`);
          this.loadCertificates();
          this.loadParticipants();
          this.generatingAll = false;
        },
        error: (error) => {
          console.error('Error generating certificates:', error);
          this.generatingAll = false;
          alert('Failed to generate certificates. Please ensure you are logged in and the server is running.');
        }
      });
    }
  }

  downloadCertificate(participantId: number): void {
    const cert = this.certificates.find(c => c.participant_id === participantId);
    if (cert) {
      this.downloadCertificateById(cert.id);
    }
  }

  downloadCertificateById(certificateId: number): void {
    this.apiService.downloadCertificate(certificateId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `certificate-${certificateId}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error downloading certificate:', error);
      }
    });
  }

  deleteParticipant(id: number): void {
    if (confirm('Are you sure you want to delete this participant?')) {
      this.apiService.deleteParticipant(id).subscribe({
        next: () => {
          this.loadParticipants();
        },
        error: (error) => {
          console.error('Error deleting participant:', error);
        }
      });
    }
  }

  hasCertificate(participantId: number): boolean {
    return this.certificates.some(c => c.participant_id === participantId);
  }

  isGenerating(participantId: number): boolean {
    return !!this.generatingMap[participantId];
  }

  getParticipantName(participantId: number): string {
    const participant = this.participants.find(p => p.id === participantId);
    return participant ? participant.name : 'Unknown';
  }

  closeParticipantModal(): void {
    this.showAddParticipantModal = false;
    this.newParticipant = { name: '', email: '', phone: '' };
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  toggleSelection(participantId: number): void {
    const index = this.selectedParticipants.indexOf(participantId);
    if (index > -1) {
      this.selectedParticipants.splice(index, 1);
    } else {
      this.selectedParticipants.push(participantId);
    }
  }

  isSelected(participantId: number): boolean {
    return this.selectedParticipants.includes(participantId);
  }

  toggleSelectAll(): void {
    if (this.isAllSelected()) {
      this.selectedParticipants = [];
    } else {
      this.selectedParticipants = this.participants.map(p => p.id);
    }
  }

  isAllSelected(): boolean {
    return this.participants.length > 0 && this.selectedParticipants.length === this.participants.length;
  }

  bulkDelete(): void {
    if (this.selectedParticipants.length === 0) {
      return;
    }
    
    if (confirm(`Are you sure you want to delete ${this.selectedParticipants.length} participant(s) and their certificates?`)) {
      this.loading = true;
      this.apiService.bulkDeleteParticipants(this.eventId, this.selectedParticipants).subscribe({
        next: () => {
          this.selectedParticipants = [];
          this.loadParticipants();
          this.loadCertificates();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error deleting participants:', error);
          this.loading = false;
          alert('Failed to delete participants');
        }
      });
    }
  }
}

