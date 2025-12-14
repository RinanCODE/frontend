import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface Event {
  id: number;
  name: string;
  description?: string;
  event_date: string;
  location?: string;
  photo_path?: string;
  user_id?: number;
  template_id?: number;
  created_at: string;
  updated_at: string;
  participants_count?: number;
  certificates_count?: number;
  participants?: Participant[];
  certificates?: Certificate[];
}

export interface Participant {
  id: number;
  event_id: number;
  name: string;
  email?: string;
  phone?: string;
  additional_info?: string;
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: number;
  event_id: number;
  participant_id: number;
  certificate_id: string;
  qr_code_path?: string;
  pdf_path?: string;
  issued_date: string;
  is_valid: boolean;
  created_at: string;
  updated_at: string;
}

export interface VerificationResult {
  valid: boolean;
  message: string;
  certificate?: {
    certificate_id: string;
    participant_name: string;
    event_name: string;
    event_date?: string;
    issued_date: string;
    location?: string;
  };
}

export interface CertificateTemplate {
  id: number;
  user_id?: number;
  name: string;
  description?: string;
  type: 'default' | 'custom' | 'uploaded';
  html_template?: string;
  css_styles?: string;
  background_image_path?: string;
  customization_settings?: {
    title_text?: string;
    subtitle_text?: string;
    body_text?: string;
    title_font?: string;
    subtitle_font?: string;
    name_font?: string;
    body_font?: string;
    title_font_size?: string;
    subtitle_font_size?: string;
    name_font_size?: string;
    body_font_size?: string;
    title_color?: string;
    subtitle_color?: string;
    name_color?: string;
    body_color?: string;
  };
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl || 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
  }

  // Auth endpoints
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }

  register(name: string, email: string, password: string, password_confirmation: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, { name, email, password, password_confirmation });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}, { headers: this.getHeaders() });
  }

  getUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user`, { headers: this.getHeaders() });
  }

  // Event endpoints
  getEvents(): Observable<Event[]> {
    return this.http.get<Event[]>(`${this.apiUrl}/events`, { headers: this.getHeaders() });
  }

  getEvent(id: number): Observable<Event> {
    return this.http.get<Event>(`${this.apiUrl}/events/${id}`, { headers: this.getHeaders() });
  }

  createEvent(event: Partial<Event>, photo?: File): Observable<Event> {
    const formData = new FormData();
    formData.append('name', event.name || '');
    formData.append('event_date', event.event_date || '');
    if (event.description) formData.append('description', event.description);
    if (event.location) formData.append('location', event.location);
    if (photo) formData.append('photo', photo);
    
    const token = localStorage.getItem('auth_token');
    return this.http.post<Event>(`${this.apiUrl}/events`, formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      })
    });
  }

  updateEvent(id: number, event: Partial<Event>): Observable<Event> {
    return this.http.put<Event>(`${this.apiUrl}/events/${id}`, event, { headers: this.getHeaders() });
  }

  deleteEvent(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/events/${id}`, { headers: this.getHeaders() });
  }

  // Participant endpoints
  getParticipants(eventId: number): Observable<Participant[]> {
    return this.http.get<Participant[]>(`${this.apiUrl}/events/${eventId}/participants`, { headers: this.getHeaders() });
  }

  createParticipant(eventId: number, participant: Partial<Participant>): Observable<Participant> {
    return this.http.post<Participant>(`${this.apiUrl}/events/${eventId}/participants`, participant, { headers: this.getHeaders() });
  }

  uploadCsv(eventId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('csv_file', file);
    const token = localStorage.getItem('auth_token');
    return this.http.post(`${this.apiUrl}/events/${eventId}/participants/upload-csv`, formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      })
    });
  }

  updateParticipant(id: number, participant: Partial<Participant>): Observable<Participant> {
    return this.http.put<Participant>(`${this.apiUrl}/participants/${id}`, participant, { headers: this.getHeaders() });
  }

  deleteParticipant(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/participants/${id}`, { headers: this.getHeaders() });
  }

  bulkDeleteParticipants(eventId: number, participantIds: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/events/${eventId}/participants/bulk-delete`, 
      { participant_ids: participantIds }, 
      { headers: this.getHeaders() });
  }

  // Certificate endpoints
  generateCertificatesForEvent(eventId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/events/${eventId}/certificates/generate`, {}, { headers: this.getHeaders() });
  }

  generateCertificateForParticipant(participantId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/participants/${participantId}/certificate/generate`, {}, { headers: this.getHeaders() });
  }

  downloadCertificate(certificateId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/certificates/${certificateId}/download`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    });
  }

  // Verification endpoint (public)
  verifyCertificate(certificateId: string): Observable<VerificationResult> {
    return this.http.get<VerificationResult>(`${this.apiUrl}/verify/${certificateId}`);
  }

  // Password reset endpoints (public)
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(email: string, token: string, password: string, password_confirmation: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, {
      email,
      token,
      password,
      password_confirmation
    });
  }

  // Certificate Template endpoints
  getTemplates(): Observable<CertificateTemplate[]> {
    return this.http.get<CertificateTemplate[]>(`${this.apiUrl}/certificate-templates`, { headers: this.getHeaders() });
  }

  getTemplate(id: number): Observable<CertificateTemplate> {
    return this.http.get<CertificateTemplate>(`${this.apiUrl}/certificate-templates/${id}`, { headers: this.getHeaders() });
  }

  createTemplate(template: Partial<CertificateTemplate>, backgroundImage?: File): Observable<CertificateTemplate> {
    const formData = new FormData();
    formData.append('name', template.name || '');
    formData.append('type', template.type || 'custom');
    if (template.description) formData.append('description', template.description);
    if (template.html_template) formData.append('html_template', template.html_template);
    if (template.css_styles) formData.append('css_styles', template.css_styles);
    if (template.customization_settings) formData.append('customization_settings', JSON.stringify(template.customization_settings));
    if (backgroundImage) formData.append('background_image', backgroundImage);
    
    const token = localStorage.getItem('auth_token');
    return this.http.post<CertificateTemplate>(`${this.apiUrl}/certificate-templates`, formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      })
    });
  }

  updateTemplate(id: number, template: Partial<CertificateTemplate>, backgroundImage?: File): Observable<CertificateTemplate> {
    const formData = new FormData();
    if (template.name) formData.append('name', template.name);
    if (template.description) formData.append('description', template.description);
    if (template.html_template) formData.append('html_template', template.html_template);
    if (template.css_styles) formData.append('css_styles', template.css_styles);
    if (template.customization_settings) formData.append('customization_settings', JSON.stringify(template.customization_settings));
    if (backgroundImage) formData.append('background_image', backgroundImage);
    // Use POST with method override to support file uploads reliably
    formData.append('_method', 'PUT');
    
    const token = localStorage.getItem('auth_token');
    return this.http.post<CertificateTemplate>(`${this.apiUrl}/certificate-templates/${id}`, formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      })
    });
  }

  deleteTemplate(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/certificate-templates/${id}`, { headers: this.getHeaders() });
  }

  getDefaultTemplates(): Observable<CertificateTemplate[]> {
    return this.http.get<CertificateTemplate[]>(`${this.apiUrl}/certificate-templates/defaults/list`, { headers: this.getHeaders() });
  }

  generateCertificatesForEventWithTemplate(eventId: number, templateId?: number): Observable<any> {
    const body = templateId ? { template_id: templateId } : {};
    return this.http.post(`${this.apiUrl}/events/${eventId}/certificates/generate`, body, { headers: this.getHeaders() });
  }

  generateCertificateForParticipantWithTemplate(participantId: number, templateId?: number): Observable<any> {
    const body = templateId ? { template_id: templateId } : {};
    return this.http.post(`${this.apiUrl}/participants/${participantId}/certificate/generate`, body, { headers: this.getHeaders() });
  }
}

