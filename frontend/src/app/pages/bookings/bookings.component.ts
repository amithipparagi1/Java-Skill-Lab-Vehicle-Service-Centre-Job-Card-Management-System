import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ServiceBooking, Vehicle } from '../../models/models';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bookings.component.html'
})
export class BookingsComponent implements OnInit {
  bookings: ServiceBooking[] = [];
  vehicles: Vehicle[] = [];
  statuses = ['OPEN', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'DELIVERED', 'CANCELLED'];

  form = {
    bookingNumber: '',
    vehicleId: '',
    bookingDate: new Date().toISOString().slice(0, 10),
    description: ''
  };
  editingId: number | null = null;
  message = '';
  error = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.api.getBookings().subscribe({
      next: data => (this.bookings = data),
      error: err => (this.error = this.api.getErrorMessage(err))
    });
    this.api.getVehicles().subscribe({
      next: data => (this.vehicles = data)
    });
  }

  saveBooking(): void {
    this.message = '';
    this.error = '';

    const payload = {
      bookingNumber: this.form.bookingNumber.trim(),
      vehicleId: Number(this.form.vehicleId),
      bookingDate: this.form.bookingDate,
      description: this.form.description.trim() || null
    };

    const request = this.editingId
      ? this.api.updateBooking(this.editingId, payload)
      : this.api.createBooking(payload);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Booking updated!' : 'Booking created!';
        this.resetForm();
        this.loadData();
      },
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  editBooking(b: ServiceBooking): void {
    this.editingId = b.bookingId!;
    this.form = {
      bookingNumber: b.bookingNumber,
      vehicleId: String(b.vehicle?.vehicleId || ''),
      bookingDate: b.bookingDate,
      description: b.description || ''
    };
    this.message = '';
    this.error = '';
  }

  changeStatus(id: number, newStatus: string): void {
    if (!newStatus) return;
    this.message = '';
    this.error = '';

    this.api.updateBookingStatus(id, newStatus).subscribe({
      next: () => {
        this.message = `Status changed to ${newStatus}`;
        this.loadData();
      },
      error: err => {
        this.error = this.api.getErrorMessage(err);
        this.loadData();
      }
    });
  }

  deleteBooking(id: number): void {
    if (!confirm('Delete this booking?')) return;
    this.message = '';
    this.error = '';

    this.api.deleteBooking(id).subscribe({
      next: () => {
        this.message = 'Booking deleted.';
        this.loadData();
      },
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = {
      bookingNumber: '',
      vehicleId: '',
      bookingDate: new Date().toISOString().slice(0, 10),
      description: ''
    };
  }
}
