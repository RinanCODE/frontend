import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService, Event } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <h1>E-Certificate System</h1>
        <div class="header-actions">
          <span>Welcome, {{ currentUser?.name }}</span>
          <button (click)="logout()" class="btn btn-danger logout-btn">Logout</button>
        </div>
      </header>

      <div class="dashboard-content">
        <div class="dashboard-actions">
          <button (click)="showCreateEventModal = true" class="btn btn-primary">Create New Event</button>
          <a routerLink="/templates" class="btn btn-secondary">Manage Templates</a>
        </div>

        <div class="events-grid">
          <div *ngFor="let event of events" class="event-card">
            <div *ngIf="event.photo_path" class="event-photo">
              <img [src]="getPhotoUrl(event.photo_path)" [alt]="event.name">
            </div>
            <h3>{{ event.name }}</h3>
            <p class="event-date">{{ formatDate(event.event_date) }}</p>
            <p class="event-location" *ngIf="event.location">{{ event.location }}</p>
            <div class="event-stats">
              <span>Participants: {{ event.participants_count || 0 }}</span>
              <span>Certificates: {{ event.certificates_count || 0 }}</span>
            </div>
            <div class="event-actions">
              <a [routerLink]="['/events', event.id]" class="btn btn-secondary">Manage</a>
              <button (click)="deleteEvent(event.id)" class="btn btn-danger" [disabled]="deletingEventId === event.id">
                {{ deletingEventId === event.id ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="events.length === 0" class="empty-state">
          <p>No events yet. Create your first event to get started!</p>
        </div>
      </div>
    </div>

    <!-- Create Event Modal -->
    <div *ngIf="showCreateEventModal" class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <h2>Create New Event</h2>
        <form (ngSubmit)="createEvent()" #eventForm="ngForm">
          <div class="form-group">
            <label>Event Name *</label>
            <input type="text" [(ngModel)]="newEvent.name" name="name" required #nameInput="ngModel">
            <span *ngIf="nameInput.invalid && nameInput.touched" class="warning-text">⚠ Event name is required</span>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea [(ngModel)]="newEvent.description" name="description" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label>Event Date *</label>
            <input type="date" [(ngModel)]="newEvent.event_date" name="event_date" required #dateInput="ngModel">
            <span *ngIf="dateInput.invalid && dateInput.touched" class="warning-text">⚠ Event date is required</span>
          </div>
          <div class="form-group">
            <label>Location</label>
            <input type="text" [(ngModel)]="newEvent.location" name="location">
          </div>
          
          <div class="form-group">
            <label>Event Photo</label>
            <input type="file" (change)="onPhotoSelected($event)" accept="image/*" #photoInput>
            <small>Accepted formats: JPEG, PNG, JPG, GIF (max 2MB)</small>
            <div *ngIf="selectedPhoto" class="photo-preview">
              <span>Selected: {{ selectedPhoto.name }}</span>
              <button type="button" (click)="clearPhoto()" class="btn btn-danger btn-small">Clear</button>
            </div>
          </div>
          <div *ngIf="error" class="error-message">{{ error }}</div>
          <div class="modal-actions">
            <button type="button" (click)="closeModal()" class="btn btn-outline">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="loading || !eventForm.valid">{{ loading ? 'Creating...' : 'Create Event' }}</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: #f5f5f5;
    }
    
    .dashboard-header {
      background: white;
      padding: 20px 40px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .dashboard-header h1 {
      margin: 0;
      color: #667eea;
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    
    .logout-btn {
      padding: 8px 16px;
      background: #e74c3c;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
    }
    
    .dashboard-content {
      padding: 40px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .dashboard-actions {
      margin-bottom: 30px;
    }
    
    .btn-primary {
      padding: 12px 24px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      margin-right: 10px;
    }
    
    .dashboard-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    
    .dashboard-actions .btn-secondary {
      padding: 12px 24px;
      background: #27ae60;
      color: white;
      text-decoration: none;
      border-radius: 5px;
      font-size: 16px;
    }
    
    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }
    
    .event-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    
    .event-photo {
      width: 100%;
      height: 200px;
      overflow: hidden;
      border-radius: 5px;
      margin-bottom: 15px;
    }
    
    .event-photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .event-card h3 {
      margin: 0 0 10px 0;
      color: #333;
    }
    
    .event-date {
      color: #666;
      margin: 5px 0;
    }
    
    .event-location {
      color: #888;
      margin: 5px 0;
    }
    
    .event-stats {
      display: flex;
      gap: 15px;
      margin: 15px 0;
      color: #555;
    }
    
    .event-actions {
      margin-top: 15px;
    }
    
    .btn-secondary {
      display: inline-block;
      padding: 8px 16px;
      background: #667eea;
      color: white;
      text-decoration: none;
      border-radius: 5px;
      margin-right: 10px;
    }
    
    .btn-delete {
      padding: 8px 16px;
      background: #e74c3c;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
    }
    
    .btn-delete:hover:not(:disabled) {
      background: #c0392b;
    }
    
    .btn-delete:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .event-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #666;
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
      margin-bottom: 20px;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
    }
    
    .form-group input,
    .form-group textarea {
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
    
    .error-message {
      color: #e74c3c;
      margin-bottom: 15px;
    }
    
    .warning-text {
      color: #e74c3c;
      font-size: 12px;
      display: block;
      margin-top: 5px;
    }
    
    .photo-preview {
      margin-top: 10px;
      padding: 10px;
      background: #f0f0f0;
      border-radius: 5px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .btn-clear {
      padding: 5px 10px;
      background: #e74c3c;
      color: white;
      border: none;
      border-radius: 3px;
      cursor: pointer;
      font-size: 12px;
    }
    
    small {
      display: block;
      color: #666;
      font-size: 12px;
      margin-top: 5px;
    }
  `]
})
export class DashboardComponent implements OnInit {
  events: Event[] = [];
  currentUser: any;
  showCreateEventModal = false;
  loading = false;
  error = '';
  deletingEventId: number | null = null;
  newEvent: Partial<Event> = {
    name: '',
    description: '',
    event_date: '',
    location: ''
  };
  selectedPhoto: File | null = null;

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadEvents();
  }

  loadEvents(): void {
    this.apiService.getEvents().subscribe({
      next: (events) => {
        this.events = events;
      },
      error: (error) => {
        console.error('Error loading events:', error);
      }
    });
  }

  onPhotoSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        this.error = 'Invalid file type. Please select a JPEG, PNG, JPG, or GIF image.';
        return;
      }
      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        this.error = 'File size exceeds 2MB limit.';
        return;
      }
      this.selectedPhoto = file;
      this.error = '';
    }
  }

  clearPhoto(): void {
    this.selectedPhoto = null;
  }

  createEvent(): void {
    this.loading = true;
    this.error = '';

    this.apiService.createEvent(this.newEvent, this.selectedPhoto || undefined).subscribe({
      next: () => {
        this.loadEvents();
        this.closeModal();
        this.loading = false;
      },
      error: (error) => {
        this.error = error.error?.message || 'Failed to create event';
        this.loading = false;
      }
    });
  }

  closeModal(): void {
    this.showCreateEventModal = false;
    this.newEvent = { name: '', description: '', event_date: '', location: '' };
    this.selectedPhoto = null;
    this.error = '';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }

  getPhotoUrl(photoPath: string): string {
    // Assuming the backend serves photos from storage/public
    const apiUrl = 'http://localhost:8000';
    return `${apiUrl}/storage/${photoPath}`;
  }

  deleteEvent(eventId: number): void {
    if (!confirm('Are you sure you want to delete this event? This will also delete all associated participants and certificates. This action cannot be undone.')) {
      return;
    }

    this.deletingEventId = eventId;
    this.apiService.deleteEvent(eventId).subscribe({
      next: () => {
        this.loadEvents();
        this.deletingEventId = null;
      },
      error: (error) => {
        console.error('Error deleting event:', error);
        alert(error.error?.message || 'Failed to delete event. You can only delete events you created.');
        this.deletingEventId = null;
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}

