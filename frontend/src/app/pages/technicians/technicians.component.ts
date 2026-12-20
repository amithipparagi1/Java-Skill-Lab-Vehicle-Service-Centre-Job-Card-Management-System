import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Technician } from '../../models/models';

@Component({
  selector: 'app-technicians',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './technicians.component.html'
})
export class TechniciansComponent implements OnInit {
  technicians: Technician[] = [];
  form: Technician = {
    technicianCode: '',
    fullName: '',
    skillArea: '',
    phone: '',
    availabilityStatus: 'AVAILABLE'
  };
  editingId: number | null = null;
  message = '';
  error = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadTechnicians();
  }

  loadTechnicians(): void {
    this.api.getTechnicians().subscribe({
      next: data => (this.technicians = data),
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  saveTechnician(): void {
    this.message = '';
    this.error = '';

    const payload = {
      technicianCode: this.form.technicianCode.trim().toUpperCase(),
      fullName: this.form.fullName.trim(),
      skillArea: this.form.skillArea?.trim() || null,
      phone: this.form.phone?.trim() || null,
      availabilityStatus: this.form.availabilityStatus
    };

    const request = this.editingId
      ? this.api.updateTechnician(this.editingId, payload)
      : this.api.createTechnician(payload);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Technician updated!' : 'Technician added!';
        this.resetForm();
        this.loadTechnicians();
      },
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  editTechnician(t: Technician): void {
    this.editingId = t.technicianId!;
    this.form = {
      technicianCode: t.technicianCode,
      fullName: t.fullName,
      skillArea: t.skillArea || '',
      phone: t.phone || '',
      availabilityStatus: t.availabilityStatus
    };
    this.message = '';
    this.error = '';
  }

  deleteTechnician(id: number): void {
    if (!confirm('Delete this technician?')) return;
    this.message = '';
    this.error = '';

    this.api.deleteTechnician(id).subscribe({
      next: () => {
        this.message = 'Technician deleted.';
        this.loadTechnicians();
      },
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = {
      technicianCode: '',
      fullName: '',
      skillArea: '',
      phone: '',
      availabilityStatus: 'AVAILABLE'
    };
  }
}
