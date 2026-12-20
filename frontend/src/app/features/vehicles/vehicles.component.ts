import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { Customer, FUEL_TYPES, Vehicle } from '../../core/models/api.models';
import { extractApiError } from '../../core/utils/error.util';

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './vehicles.component.html'
})
export class VehiclesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly fuelTypes = FUEL_TYPES;
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly vehicles = signal<Vehicle[]>([]);
  readonly customers = signal<Customer[]>([]);
  readonly search = signal('');
  readonly fuelFilter = signal<string>('ALL');
  readonly modalOpen = signal(false);
  readonly editing = signal<Vehicle | null>(null);
  readonly formError = signal<string | null>(null);
  readonly fieldErrors = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group({
    customerId: [0, [Validators.required, Validators.min(1)]],
    registrationNumber: ['', [Validators.required, Validators.maxLength(50)]],
    make: ['', [Validators.required, Validators.maxLength(100)]],
    model: ['', [Validators.required, Validators.maxLength(100)]],
    year: [new Date().getFullYear(), [Validators.required, Validators.min(1886), Validators.max(2100)]],
    fuelType: ['Petrol']
  });

  readonly filteredVehicles = computed(() => {
    const q = this.search().trim().toLowerCase();
    const fuel = this.fuelFilter();
    return this.vehicles().filter(v => {
      if (fuel !== 'ALL' && (v.fuelType ?? '').toLowerCase() !== fuel.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        v.registrationNumber.toLowerCase().includes(q) ||
        v.make.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        (v.fuelType ?? '').toLowerCase().includes(q) ||
        (v.customer?.fullName ?? '').toLowerCase().includes(q) ||
        String(v.year).includes(q)
      );
    });
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      vehicles: this.api.getVehicles(),
      customers: this.api.getCustomers()
    }).subscribe({
      next: res => {
        this.vehicles.set(res.vehicles);
        this.customers.set(res.customers);
        this.loading.set(false);
      },
      error: err => {
        this.toast.error('Failed to load vehicles', extractApiError(err).message);
        this.loading.set(false);
      }
    });
  }

  onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  openCreate(): void {
    this.editing.set(null);
    this.formError.set(null);
    this.fieldErrors.set({});
    const defaultCustomerId = this.customers()[0]?.customerId ?? 0;
    this.form.reset({
      customerId: defaultCustomerId,
      registrationNumber: '',
      make: '',
      model: '',
      year: new Date().getFullYear(),
      fuelType: 'Petrol'
    });
    this.modalOpen.set(true);
  }

  openEdit(vehicle: Vehicle): void {
    this.editing.set(vehicle);
    this.formError.set(null);
    this.fieldErrors.set({});
    this.form.reset({
      customerId: vehicle.customer?.customerId ?? (this.customers()[0]?.customerId ?? 0),
      registrationNumber: vehicle.registrationNumber,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      fuelType: vehicle.fuelType ?? 'Petrol'
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.formError.set(null);
    this.fieldErrors.set({});

    const raw = this.form.getRawValue();
    const payload = {
      customerId: Number(raw.customerId),
      registrationNumber: raw.registrationNumber.trim().toUpperCase(),
      make: raw.make.trim(),
      model: raw.model.trim(),
      year: Number(raw.year),
      fuelType: raw.fuelType.trim() || null
    };

    const current = this.editing();
    const req$ = current
      ? this.api.updateVehicle(current.vehicleId, payload)
      : this.api.createVehicle(payload);

    req$.subscribe({
      next: saved => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(
          current ? 'Vehicle updated' : 'Vehicle registered',
          `${saved.registrationNumber} · ${saved.make} ${saved.model}`
        );
        this.load();
      },
      error: err => {
        this.saving.set(false);
        const parsed = extractApiError(err);
        this.formError.set(parsed.message);
        this.fieldErrors.set(parsed.fields);
      }
    });
  }

  async deleteVehicle(vehicle: Vehicle): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete vehicle?',
      message: `Remove ${vehicle.registrationNumber} (${vehicle.make} ${vehicle.model})? Vehicles referenced by service bookings cannot be deleted.`,
      confirmText: 'Delete Vehicle',
      tone: 'danger'
    });
    if (!ok) return;

    this.api.deleteVehicle(vehicle.vehicleId).subscribe({
      next: () => {
        this.toast.success('Vehicle deleted', vehicle.registrationNumber);
        this.load();
      },
      error: err => {
        this.toast.error('Cannot delete vehicle', extractApiError(err).message);
      }
    });
  }
}
