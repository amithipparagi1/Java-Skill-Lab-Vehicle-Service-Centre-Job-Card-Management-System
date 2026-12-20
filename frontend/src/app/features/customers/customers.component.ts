import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { Customer, Vehicle } from '../../core/models/api.models';
import { extractApiError } from '../../core/utils/error.util';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './customers.component.html'
})
export class CustomersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly customers = signal<Customer[]>([]);
  readonly vehicles = signal<Vehicle[]>([]);
  readonly search = signal('');
  readonly modalOpen = signal(false);
  readonly editing = signal<Customer | null>(null);
  readonly formError = signal<string | null>(null);
  readonly fieldErrors = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(255)]],
    phone: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.email, Validators.maxLength(255)]],
    address: ['', [Validators.maxLength(500)]]
  });

  readonly vehicleCountMap = computed(() => {
    const map = new Map<number, number>();
    for (const v of this.vehicles()) {
      const cid = v.customer?.customerId;
      if (cid != null) {
        map.set(cid, (map.get(cid) ?? 0) + 1);
      }
    }
    return map;
  });

  readonly filteredCustomers = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.customers();
    return this.customers().filter(c =>
      c.fullName.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.email ?? '').toLowerCase().includes(q) ||
      (c.address ?? '').toLowerCase().includes(q) ||
      String(c.customerId).includes(q)
    );
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      customers: this.api.getCustomers(),
      vehicles: this.api.getVehicles()
    }).subscribe({
      next: res => {
        this.customers.set(res.customers);
        this.vehicles.set(res.vehicles);
        this.loading.set(false);
      },
      error: err => {
        this.toast.error('Failed to load customers', extractApiError(err).message);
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
    this.form.reset({ fullName: '', phone: '', email: '', address: '' });
    this.modalOpen.set(true);
  }

  openEdit(customer: Customer): void {
    this.editing.set(customer);
    this.formError.set(null);
    this.fieldErrors.set({});
    this.form.reset({
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email ?? '',
      address: customer.address ?? ''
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
      fullName: raw.fullName.trim(),
      phone: raw.phone.trim(),
      email: raw.email.trim() || null,
      address: raw.address.trim() || null
    };

    const current = this.editing();
    const req$ = current
      ? this.api.updateCustomer(current.customerId, payload)
      : this.api.createCustomer(payload);

    req$.subscribe({
      next: saved => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(
          current ? 'Customer updated' : 'Customer added',
          saved.fullName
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

  async deleteCustomer(customer: Customer): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete customer?',
      message: `Remove "${customer.fullName}" from the directory? Customers with registered vehicles cannot be deleted.`,
      confirmText: 'Delete Customer',
      tone: 'danger'
    });
    if (!ok) return;

    this.api.deleteCustomer(customer.customerId).subscribe({
      next: () => {
        this.toast.success('Customer deleted', customer.fullName);
        this.load();
      },
      error: err => {
        this.toast.error('Cannot delete customer', extractApiError(err).message);
      }
    });
  }
}
