import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Customer, Vehicle } from '../../models/models';

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vehicles.component.html'
})
export class VehiclesComponent implements OnInit {
  vehicles: Vehicle[] = [];
  customers: Customer[] = [];
  form = {
    customerId: '',
    registrationNumber: '',
    make: '',
    model: '',
    year: new Date().getFullYear(),
    fuelType: 'Petrol'
  };
  editingId: number | null = null;
  message = '';
  error = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.api.getVehicles().subscribe({
      next: data => (this.vehicles = data),
      error: err => (this.error = this.api.getErrorMessage(err))
    });
    this.api.getCustomers().subscribe({
      next: data => (this.customers = data)
    });
  }

  saveVehicle(): void {
    this.message = '';
    this.error = '';

    const payload = {
      customerId: Number(this.form.customerId),
      registrationNumber: this.form.registrationNumber.trim().toUpperCase(),
      make: this.form.make.trim(),
      model: this.form.model.trim(),
      year: Number(this.form.year),
      fuelType: this.form.fuelType
    };

    const request = this.editingId
      ? this.api.updateVehicle(this.editingId, payload)
      : this.api.createVehicle(payload);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Vehicle updated!' : 'Vehicle added!';
        this.resetForm();
        this.loadData();
      },
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  editVehicle(v: Vehicle): void {
    this.editingId = v.vehicleId!;
    this.form = {
      customerId: String(v.customer?.customerId || ''),
      registrationNumber: v.registrationNumber,
      make: v.make,
      model: v.model,
      year: v.year,
      fuelType: v.fuelType || 'Petrol'
    };
    this.message = '';
    this.error = '';
  }

  deleteVehicle(id: number): void {
    if (!confirm('Delete this vehicle?')) return;
    this.message = '';
    this.error = '';

    this.api.deleteVehicle(id).subscribe({
      next: () => {
        this.message = 'Vehicle deleted.';
        this.loadData();
      },
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = {
      customerId: '',
      registrationNumber: '',
      make: '',
      model: '',
      year: new Date().getFullYear(),
      fuelType: 'Petrol'
    };
  }
}
