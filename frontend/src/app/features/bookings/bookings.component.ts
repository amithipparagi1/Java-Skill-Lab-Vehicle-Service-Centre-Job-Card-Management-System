import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import {
  ALL_WORKFLOW_STATUSES,
  BookingStatus,
  JobCard,
  ServiceBooking,
  Vehicle,
  formatStatus,
  getAllowedBookingTransitions,
  todayIso
} from '../../core/models/api.models';
import { extractApiError } from '../../core/utils/error.util';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './bookings.component.html'
})
export class BookingsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly allStatuses = ALL_WORKFLOW_STATUSES;
  readonly formatStatus = formatStatus;
  readonly allowedTransitions = getAllowedBookingTransitions;

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly bookings = signal<ServiceBooking[]>([]);
  readonly vehicles = signal<Vehicle[]>([]);
  readonly jobCards = signal<JobCard[]>([]);
  readonly search = signal('');
  readonly statusFilter = signal<'ALL' | BookingStatus>('ALL');
  readonly modalOpen = signal(false);
  readonly editing = signal<ServiceBooking | null>(null);
  readonly formError = signal<string | null>(null);
  readonly fieldErrors = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group({
    bookingNumber: ['', [Validators.required, Validators.maxLength(50)]],
    vehicleId: [0, [Validators.required, Validators.min(1)]],
    bookingDate: [todayIso(), [Validators.required]],
    description: ['', [Validators.maxLength(2000)]]
  });

  readonly jobCardByBookingId = computed(() => {
    const map = new Map<number, JobCard>();
    for (const jc of this.jobCards()) {
      map.set(jc.booking.bookingId, jc);
    }
    return map;
  });

  readonly countByStatus = computed(() => {
    const counts: Record<string, number> = {};
    for (const b of this.bookings()) {
      counts[b.bookingStatus] = (counts[b.bookingStatus] ?? 0) + 1;
    }
    return counts;
  });

  readonly filteredBookings = computed(() => {
    const q = this.search().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.bookings().filter(b => {
      if (filter !== 'ALL' && b.bookingStatus !== filter) return false;
      if (!q) return true;
      return (
        b.bookingNumber.toLowerCase().includes(q) ||
        b.vehicle.registrationNumber.toLowerCase().includes(q) ||
        b.vehicle.make.toLowerCase().includes(q) ||
        b.vehicle.model.toLowerCase().includes(q) ||
        (b.vehicle.customer?.fullName ?? '').toLowerCase().includes(q) ||
        (b.description ?? '').toLowerCase().includes(q)
      );
    });
  });

  ngOnInit(): void {
    this.load(() => {
      const wantsNew = this.route.snapshot.queryParamMap.get('new');
      if (wantsNew === '1') {
        this.openCreate();
      }
    });
  }

  load(after?: () => void): void {
    this.loading.set(true);
    forkJoin({
      bookings: this.api.getBookings(),
      vehicles: this.api.getVehicles(),
      jobCards: this.api.getJobCards()
    }).subscribe({
      next: res => {
        this.bookings.set(res.bookings);
        this.vehicles.set(res.vehicles);
        this.jobCards.set(res.jobCards);
        this.loading.set(false);
        after?.();
      },
      error: err => {
        this.toast.error('Failed to load bookings', extractApiError(err).message);
        this.loading.set(false);
      }
    });
  }

  onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  private suggestBookingNumber(): string {
    const year = new Date().getFullYear();
    const seq = this.bookings().length + 1;
    return `BK-${year}-${String(seq).padStart(3, '0')}`;
  }

  openCreate(): void {
    this.editing.set(null);
    this.formError.set(null);
    this.fieldErrors.set({});
    this.form.reset({
      bookingNumber: this.suggestBookingNumber(),
      vehicleId: this.vehicles()[0]?.vehicleId ?? 0,
      bookingDate: todayIso(),
      description: ''
    });
    this.modalOpen.set(true);
  }

  openEdit(booking: ServiceBooking): void {
    this.editing.set(booking);
    this.formError.set(null);
    this.fieldErrors.set({});
    this.form.reset({
      bookingNumber: booking.bookingNumber,
      vehicleId: booking.vehicle.vehicleId,
      bookingDate: booking.bookingDate,
      description: booking.description ?? ''
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  changeStatus(booking: ServiceBooking, event: Event): void {
    const next = (event.target as HTMLSelectElement).value as BookingStatus;
    if (!next || next === booking.bookingStatus) return;

    this.api.updateBookingStatus(booking.bookingId, next).subscribe({
      next: () => {
        this.toast.success(
          `Booking ${booking.bookingNumber} updated`,
          `Status changed to ${formatStatus(next)}`
        );
        this.load();
      },
      error: err => {
        this.toast.error('Invalid status transition', extractApiError(err).message);
        this.load();
      }
    });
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
      bookingNumber: raw.bookingNumber.trim(),
      vehicleId: Number(raw.vehicleId),
      bookingDate: raw.bookingDate,
      description: raw.description.trim() || null
    };

    const current = this.editing();
    const req$ = current
      ? this.api.updateBooking(current.bookingId, payload)
      : this.api.createBooking(payload);

    req$.subscribe({
      next: saved => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(
          current ? 'Booking updated' : 'Service booking created',
          saved.bookingNumber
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

  async deleteBooking(booking: ServiceBooking): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete service booking?',
      message: `Delete booking ${booking.bookingNumber}? Bookings linked to a job card cannot be deleted.`,
      confirmText: 'Delete Booking',
      tone: 'danger'
    });
    if (!ok) return;

    this.api.deleteBooking(booking.bookingId).subscribe({
      next: () => {
        this.toast.success('Booking deleted', booking.bookingNumber);
        this.load();
      },
      error: err => {
        this.toast.error('Cannot delete booking', extractApiError(err).message);
      }
    });
  }
}
