import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService, CertificateTemplate } from '../../services/api.service';

@Component({
  selector: 'app-template-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="template-manager-container">
      <header class="manager-header">
        <button (click)="goBack()" class="btn btn-outline back-btn">← Back to Dashboard</button>
        <h1>Certificate Templates</h1>
        <button (click)="showCreateModal = true" class="btn btn-primary">Create New Template</button>
      </header>

      <div class="templates-grid">
        <div *ngFor="let template of templates" class="template-card">
          <div class="template-header">
            <h3>{{ template.name }}</h3>
            <span *ngIf="template.is_default" class="badge-default">Default</span>
          </div>
          <p class="template-description">{{ template.description || 'No description' }}</p>
          <div class="template-actions">
            <button (click)="editTemplate(template)" class="btn btn-small btn-primary">Edit</button>
            <button (click)="customizeTemplate(template)" class="btn btn-small btn-success">Customize</button>
            <button *ngIf="!template.is_default" (click)="deleteTemplate(template.id)" class="btn btn-small btn-danger">Delete</button>
          </div>
        </div>
      </div>

      <div *ngIf="templates.length === 0" class="empty-state">
        <p>No templates found. Create your first template to get started!</p>
      </div>
    </div>

    <!-- Create/Edit Template Modal -->
    <div *ngIf="showCreateModal || editingTemplate" class="modal-overlay" (click)="closeModal()">
      <div class="modal-content large" (click)="$event.stopPropagation()">
        <h2>{{ editingTemplate ? 'Edit Template' : 'Create New Template' }}</h2>
        <form (ngSubmit)="saveTemplate()" #templateForm="ngForm">
          <div class="form-layout">
            <div class="form-column">
              <div class="form-group">
                <label>Template Name *</label>
                <input type="text" [(ngModel)]="currentTemplate.name" name="name" required>
              </div>
              <div class="form-group">
                <label>Description</label>
                <textarea [(ngModel)]="currentTemplate.description" name="description" rows="2"></textarea>
              </div>
              <div class="form-group">
                <label>Background Image</label>
                <input type="file" (change)="onBackgroundImageSelected($event)" accept="image/*">
                <small>Upload a background image for the certificate (optional)</small>
              </div>
              <div *ngIf="editingTemplate && editingTemplate.background_image_path" class="form-group current-background">
                <label>Current Background</label>
                <div class="current-background-preview">
                  <img [src]="getBackgroundImageUrl(editingTemplate)" alt="Current background">
                </div>
              </div>
            </div>

            <div class="preview-column">
              <h3>Live Preview</h3>
              <div class="preview-wrapper">
                <div class="certificate-preview">
                  <ng-container *ngIf="previewBackgroundUrl; else noBg">
                    <div class="preview-background" [style.backgroundImage]="'url(' + previewBackgroundUrl + ')'"></div>
                  </ng-container>
                  <ng-template #noBg>
                    <div class="preview-background placeholder">No background image</div>
                  </ng-template>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="loading || !templateForm.valid">{{ loading ? 'Saving...' : 'Save Template' }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Customize Template Modal -->
    <div *ngIf="customizingTemplate" class="modal-overlay" (click)="closeCustomizeModal()">
      <div class="modal-content xlarge" (click)="$event.stopPropagation()">
        <h2>Customize Template: {{ customizingTemplate.name }}</h2>
        <form (ngSubmit)="saveCustomization()" #customizeForm="ngForm">
          <div class="form-layout">
            <div class="form-column">
              <div class="customization-section">
                <h3>Text Content</h3>
                <div class="form-group">
                  <label>Title Text</label>
                  <input type="text" [(ngModel)]="customizationSettings.title_text" name="title_text">
                </div>
                <div class="form-group">
                  <label>Subtitle Text</label>
                  <input type="text" [(ngModel)]="customizationSettings.subtitle_text" name="subtitle_text">
                </div>
                <div class="form-group">
                  <label>Body Text</label>
                  <input type="text" [(ngModel)]="customizationSettings.body_text" name="body_text">
                </div>
              </div>

              <div class="customization-section">
                <h3>Fonts</h3>
                <div class="form-row">
                  <div class="form-group">
                    <label>Event Name Font</label>
                    <select [(ngModel)]="customizationSettings.event_font" name="event_font">
                      <option *ngFor="let font of availableFonts" [value]="font">{{ font }}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Event Name Font Size</label>
                    <input type="text" [(ngModel)]="customizationSettings.event_font_size" name="event_font_size" placeholder="20px">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Title Font</label>
                    <select [(ngModel)]="customizationSettings.title_font" name="title_font">
                      <option *ngFor="let font of availableFonts" [value]="font">{{ font }}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Title Font Size</label>
                    <input type="text" [(ngModel)]="customizationSettings.title_font_size" name="title_font_size" placeholder="48px">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Subtitle Font</label>
                    <select [(ngModel)]="customizationSettings.subtitle_font" name="subtitle_font">
                      <option *ngFor="let font of availableFonts" [value]="font">{{ font }}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Subtitle Font Size</label>
                    <input type="text" [(ngModel)]="customizationSettings.subtitle_font_size" name="subtitle_font_size" placeholder="24px">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Recipient Name Font</label>
                    <select [(ngModel)]="customizationSettings.name_font" name="name_font">
                      <option *ngFor="let font of availableFonts" [value]="font">{{ font }}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Recipient Name Font Size</label>
                    <input type="text" [(ngModel)]="customizationSettings.name_font_size" name="name_font_size" placeholder="36px">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Body Font</label>
                    <select [(ngModel)]="customizationSettings.body_font" name="body_font">
                      <option *ngFor="let font of availableFonts" [value]="font">{{ font }}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Body Font Size</label>
                    <input type="text" [(ngModel)]="customizationSettings.body_font_size" name="body_font_size" placeholder="18px">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Date Font</label>
                    <select [(ngModel)]="customizationSettings.date_font" name="date_font">
                      <option *ngFor="let font of availableFonts" [value]="font">{{ font }}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Date Font Size</label>
                    <input type="text" [(ngModel)]="customizationSettings.date_font_size" name="date_font_size" placeholder="16px">
                  </div>
                </div>
              </div>

              <div class="customization-section">
                <h3>Colors</h3>
                <div class="form-row">
                  <div class="form-group">
                    <label>Event Name Color</label>
                    <input type="color" [(ngModel)]="customizationSettings.event_color" name="event_color">
                  </div>
                  <div class="form-group">
                    <label>Title Color</label>
                    <input type="color" [(ngModel)]="customizationSettings.title_color" name="title_color">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Subtitle Color</label>
                    <input type="color" [(ngModel)]="customizationSettings.subtitle_color" name="subtitle_color">
                  </div>
                  <div class="form-group">
                    <label>Recipient Name Color</label>
                    <input type="color" [(ngModel)]="customizationSettings.name_color" name="name_color">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Body Color</label>
                    <input type="color" [(ngModel)]="customizationSettings.body_color" name="body_color">
                  </div>
                  <div class="form-group">
                    <label>Date Color</label>
                    <input type="color" [(ngModel)]="customizationSettings.date_color" name="date_color">
                  </div>
                </div>
              </div>
            </div>

            <div class="preview-column">
              <h3>Live Preview</h3>
              <div class="preview-wrapper">
                <div class="certificate-preview">
                  <ng-container *ngIf="previewBackgroundUrl; else noBgCustomize">
                    <div class="preview-background" [style.backgroundImage]="'url(' + previewBackgroundUrl + ')'"></div>
                  </ng-container>
                  <ng-template #noBgCustomize>
                    <div class="preview-background placeholder">No background image</div>
                  </ng-template>

                  <div class="preview-overlay">
                    <div class="preview-event"
                         [ngStyle]="{
                           'font-family': customizationSettings.event_font || 'Arial',
                           'font-size': customizationSettings.event_font_size || '20px',
                           'color': customizationSettings.event_color || '#444'
                         }">
                      Sample Event Name
                    </div>
                    <div class="preview-title"
                         [ngStyle]="{
                           'font-family': customizationSettings.title_font || 'Times New Roman',
                           'font-size': customizationSettings.title_font_size || '48px',
                           'color': customizationSettings.title_color || '#222'
                         }">
                      {{ customizationSettings.title_text || 'Certificate of Participation' }}
                    </div>
                    <div class="preview-subtitle"
                         [ngStyle]="{
                           'font-family': customizationSettings.subtitle_font || 'Arial',
                           'font-size': customizationSettings.subtitle_font_size || '24px',
                           'color': customizationSettings.subtitle_color || '#444'
                         }">
                      {{ customizationSettings.subtitle_text || 'This certifies that' }}
                    </div>
                    <div class="preview-name"
                         [ngStyle]="{
                           'font-family': customizationSettings.name_font || 'Georgia',
                           'font-size': customizationSettings.name_font_size || '36px',
                           'color': customizationSettings.name_color || '#000'
                         }">
                      Recipient Name
                    </div>
                    <div class="preview-body"
                         [ngStyle]="{
                           'font-family': customizationSettings.body_font || 'Times New Roman',
                           'font-size': customizationSettings.body_font_size || '18px',
                           'color': customizationSettings.body_color || '#333'
                         }">
                      {{ customizationSettings.body_text || 'For successfully participating in the event.' }}
                    </div>
                    <div class="preview-date"
                         [ngStyle]="{
                           'font-family': customizationSettings.date_font || 'Arial',
                           'font-size': customizationSettings.date_font_size || '16px',
                           'color': customizationSettings.date_color || '#333'
                         }">
                      January 1, 2025
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-outline" (click)="closeCustomizeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="loading">{{ loading ? 'Saving...' : 'Save Customization' }}</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .template-manager-container {
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }
    
    .manager-header {
      background: white;
      padding: 20px 40px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }
    
    .back-btn {
      background: none;
      border: none;
      color: #667eea;
      cursor: pointer;
      font-size: 14px;
    }
    
    .templates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .template-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    
    .template-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    
    .badge-default {
      background: #667eea;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
    }
    
    .template-actions {
      display: flex;
      gap: 10px;
      margin-top: 15px;
    }
    
    .btn-edit, .btn-customize, .btn-delete {
      padding: 8px 16px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
    }
    
    .btn-edit { background: #667eea; color: white; }
    .btn-customize { background: #27ae60; color: white; }
    .btn-delete { background: #e74c3c; color: white; }
    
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
      max-height: 90vh;
      overflow-y: auto;
    }
    
    .modal-content.large {
      max-width: 900px;
    }
    
    .modal-content.xlarge {
      max-width: 1100px;
    }
    
    .customization-section {
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eee;
    }
    
    .customization-section h3 {
      margin-bottom: 15px;
      color: #667eea;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }
    
    .form-layout {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      gap: 24px;
      align-items: flex-start;
    }

    .form-column {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .preview-column h3 {
      margin-bottom: 10px;
    }

    .preview-wrapper {
      background: #f0f0f0;
      padding: 10px;
      border-radius: 8px;
      box-shadow: inset 0 0 4px rgba(0,0,0,0.1);
    }

    .certificate-preview {
      position: relative;
      width: 100%;
      padding-top: 70%;
      border-radius: 6px;
      overflow: hidden;
      background: #fff;
    }

    .preview-background {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      opacity: 0.9;
    }

    .preview-background.placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: #888;
      background: repeating-linear-gradient(
        45deg,
        #f5f5f5,
        #f5f5f5 10px,
        #e9e9e9 10px,
        #e9e9e9 20px
      );
      opacity: 1;
    }

    .preview-overlay {
      position: absolute;
      inset: 10% 8%;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .preview-title {
      font-weight: 700;
      margin-bottom: 10px;
    }

    .preview-event {
      margin-bottom: 8px;
      letter-spacing: 1px;
      text-transform: uppercase;
    }

    .preview-subtitle {
      margin-bottom: 20px;
    }

    .preview-name {
      margin: 10px 0;
      padding: 6px 16px;
      border-bottom: 2px solid rgba(0,0,0,0.4);
    }

    .preview-body {
      margin-top: 10px;
      max-width: 80%;
    }

    .preview-date {
      margin-top: auto;
      align-self: flex-end;
      margin-right: 5%;
    }

    .current-background-preview img {
      max-width: 100%;
      border-radius: 6px;
      border: 1px solid #ddd;
    }

    .form-group {
      margin-bottom: 15px;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
    }
    
    .form-group input, .form-group select, .form-group textarea {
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
  `]
})
export class TemplateManagerComponent implements OnInit {
  templates: CertificateTemplate[] = [];
  showCreateModal = false;
  editingTemplate: CertificateTemplate | null = null;
  customizingTemplate: CertificateTemplate | null = null;
  loading = false;
  currentTemplate: Partial<CertificateTemplate> = {
    name: '',
    description: '',
    type: 'custom'
  };
  customizationSettings: any = {};
  selectedBackgroundImage: File | null = null;
  previewBackgroundUrl: string | null = null;
  availableFonts = [
    'Times New Roman', 'Arial', 'Georgia', 'Verdana', 'Courier New',
    'Helvetica', 'Palatino', 'Garamond', 'Bookman', 'Comic Sans MS',
    'Trebuchet MS', 'Impact', 'Lucida Console', 'Tahoma', 'Century Gothic'
  ];

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTemplates();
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

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  editTemplate(template: CertificateTemplate): void {
    this.editingTemplate = template;
    this.currentTemplate = { ...template };
    this.previewBackgroundUrl = this.getBackgroundImageUrl(template);
    this.showCreateModal = true;
  }

  customizeTemplate(template: CertificateTemplate): void {
    this.customizingTemplate = template;
    this.customizationSettings = { ...(template.customization_settings || {}) };
    this.previewBackgroundUrl = this.getBackgroundImageUrl(template);
  }

  onBackgroundImageSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedBackgroundImage = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewBackgroundUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  saveTemplate(): void {
    this.loading = true;
    if (this.editingTemplate) {
      this.apiService.updateTemplate(this.editingTemplate.id, this.currentTemplate, this.selectedBackgroundImage || undefined).subscribe({
        next: () => {
          this.loadTemplates();
          this.closeModal();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error saving template:', error);
          this.loading = false;
        }
      });
    } else {
      this.apiService.createTemplate(this.currentTemplate, this.selectedBackgroundImage || undefined).subscribe({
        next: () => {
          this.loadTemplates();
          this.closeModal();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error creating template:', error);
          this.loading = false;
        }
      });
    }
  }

  saveCustomization(): void {
    if (!this.customizingTemplate) return;
    
    this.loading = true;
    const updatedTemplate = {
      ...this.customizingTemplate,
      customization_settings: this.customizationSettings
    };
    
    this.apiService.updateTemplate(this.customizingTemplate.id, updatedTemplate).subscribe({
      next: () => {
        this.loadTemplates();
        this.closeCustomizeModal();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error saving customization:', error);
        this.loading = false;
      }
    });
  }

  deleteTemplate(id: number): void {
    if (confirm('Are you sure you want to delete this template?')) {
      this.apiService.deleteTemplate(id).subscribe({
        next: () => {
          this.loadTemplates();
        },
        error: (error) => {
          console.error('Error deleting template:', error);
        }
      });
    }
  }

  closeModal(): void {
    this.showCreateModal = false;
    this.editingTemplate = null;
    this.currentTemplate = { name: '', description: '', type: 'custom' };
    this.selectedBackgroundImage = null;
    this.previewBackgroundUrl = null;
  }

  closeCustomizeModal(): void {
    this.customizingTemplate = null;
    this.customizationSettings = {};
  }

  getBackgroundImageUrl(template: CertificateTemplate | null): string | null {
    if (!template || !template.background_image_path) {
      return null;
    }
    // If the API already returns a full URL, just use it; otherwise build a URL
    // that points to Laravel's public "storage" symlink for files stored on the
    // "public" disk (e.g. certificates/templates/backgrounds/...).
    if (template.background_image_path.startsWith('http')) {
      return template.background_image_path;
    }
    const baseUrl = (this.apiService as any)['apiUrl']?.replace('/api', '') || '';
    // Files are stored via Storage::disk('public'), which are served from /storage/...
    return `${baseUrl}/storage/${template.background_image_path}`;
  }
}


