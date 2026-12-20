import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import {
  ALL_WORKFLOW_STATUSES,
  JobCard,
  JobCardStatus,
  ServiceBooking,
  Technician,
  formatCurrencyINR,
  formatStatus,
  getAllowedJobCardTransitions,
  todayIso
} from '../../core/models/api.models';
import { extractApiError } from '../../core/utils/error.util';

@Component({
  selector: 'app-job-cards',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './job-cards.component.html',
  styleUrl: './job-cards.component.css'
})
export class JobCardsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  readonly allStatuses = ALL_WORKFLOW_STATUSES;
  readonly boardColumns: JobCardStatus[] = ['OPEN', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'DELIVERED'];
  readonly formatStatus = formatStatus;
  readonly formatCurrency = formatCurrencyINR;
  readonly allowedTransitions = getAllowedJobCardTransitions;

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly viewMode = signal<'table' | 'board'>('table');

  readonly jobCards = signal<JobCard[]>([]);
  readonly bookings = signal<ServiceBooking[]>([]);
  readonly technicians = signal<Technician[]>([]);

  readonly search = signal('');
  readonly statusFilter = signal<'ALL' | JobCardStatus>('ALL');

  readonly modalOpen = signal(false);
  readonly editing = signal<JobCard | null>(null);
  readonly selectedCard = signal<JobCard | null>(null);
  readonly formError = signal<string | null>(null);
  readonly fieldErrors = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group({
    bookingId: [0, [Validators.required, Validators.min(1)]],
    technicianId: [0, [Validators.required, Validators.min(1)]],
    openedDate: [todayIso(), [Validators.required]],
    promisedDate: [''],
    labourEstimate: [1500, [Validators.required, Validators.min(0.01)]],
    jobStatus: ['IN_PROGRESS' as JobCardStatus],
    completionNotes: ['', [Validators.maxLength(2000)]]
  });

  readonly usedBookingIds = computed(
    () => new Set(this.jobCards().map(jc => jc.booking.bookingId))
  );

  readonly eligibleBookings = computed(() =>
    this.bookings().filter(
      b =>
        !this.usedBookingIds().has(b.bookingId) &&
        b.bookingStatus !== 'CANCELLED' &&
        b.bookingStatus !== 'DELIVERED'
    )
  );

  readonly assignableTechnicians = computed(() =>
    this.technicians().filter(t => t.availabilityStatus !== 'ON_LEAVE')
  );

  readonly countByStatus = computed(() => {
    const counts: Record<string, number> = {};
    for (const jc of this.jobCards()) {
      counts[jc.jobStatus] = (counts[jc.jobStatus] ?? 0) + 1;
    }
    return counts;
  });

  readonly filteredJobCards = computed(() => {
    const q = this.search().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.jobCards().filter(jc => {
      if (filter !== 'ALL' && jc.jobStatus !== filter) return false;
      if (!q) return true;
      return (
        `jc-${jc.jobCardId}`.includes(q) ||
        String(jc.jobCardId).includes(q) ||
        jc.booking.bookingNumber.toLowerCase().includes(q) ||
        jc.booking.vehicle.registrationNumber.toLowerCase().includes(q) ||
        jc.booking.vehicle.make.toLowerCase().includes(q) ||
        jc.booking.vehicle.model.toLowerCase().includes(q) ||
        (jc.booking.vehicle.customer?.fullName ?? '').toLowerCase().includes(q) ||
        jc.technician.fullName.toLowerCase().includes(q) ||
        jc.technician.technicianCode.toLowerCase().includes(q) ||
        (jc.completionNotes ?? '').toLowerCase().includes(q)
      );
    });
  });

  ngOnInit(): void {
    this.load(() => {
      const bookingIdParam = this.route.snapshot.queryParamMap.get('bookingId');
      const newParam = this.route.snapshot.queryParamMap.get('new');
      const openIdParam = this.route.snapshot.queryParamMap.get('openId');

      if (openIdParam) {
        const found = this.jobCards().find(j => j.jobCardId === Number(openIdParam));
        if (found) this.selectedCard.set(found);
      } else if (bookingIdParam) {
        this.openCreate(Number(bookingIdParam));
      } else if (newParam === '1') {
        this.openCreate();
      }
    });
  }

  load(after?: () => void): void {
    this.loading.set(true);
    forkJoin({
      jobCards: this.api.getJobCards(),
      bookings: this.api.getBookings(),
      technicians: this.api.getTechnicians()
    }).subscribe({
      next: res => {
        this.jobCards.set(res.jobCards);
        this.bookings.set(res.bookings);
        this.technicians.set(res.technicians);
        const sel = this.selectedCard();
        if (sel) {
          const updated = res.jobCards.find(j => j.jobCardId === sel.jobCardId) ?? null;
          this.selectedCard.set(updated);
        }
        this.loading.set(false);
        after?.();
      },
      error: err => {
        this.toast.error('Failed to load job cards', extractApiError(err).message);
        this.loading.set(false);
      }
    });
  }

  onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  cardsInColumn(status: JobCardStatus): JobCard[] {
    return this.filteredJobCards().filter(jc => jc.jobStatus === status);
  }

  openCreate(preselectBookingId?: number): void {
    this.editing.set(null);
    this.formError.set(null);
    this.fieldErrors.set({});
    const bookingId =
      preselectBookingId && this.eligibleBookings().some(b => b.bookingId === preselectBookingId)
        ? preselectBookingId
        : (this.eligibleBookings()[0]?.bookingId ?? 0);
    const defaultTech =
      this.assignableTechnicians().find(t => t.availabilityStatus === 'AVAILABLE')?.technicianId ??
      this.assignableTechnicians()[0]?.technicianId ??
      0;

    this.form.controls.bookingId.enable();
    this.form.reset({
      bookingId,
      technicianId: defaultTech,
      openedDate: todayIso(),
      promisedDate: '',
      labourEstimate: 1500,
      jobStatus: 'IN_PROGRESS',
      completionNotes: ''
    });
    this.modalOpen.set(true);
  }

  openEdit(card: JobCard): void {
    this.editing.set(card);
    this.formError.set(null);
    this.fieldErrors.set({});
    this.form.controls.bookingId.disable();
    this.form.reset({
      bookingId: card.booking.bookingId,
      technicianId: card.technician.technicianId,
      openedDate: card.openedDate,
      promisedDate: card.promisedDate ?? '',
      labourEstimate: Number(card.labourEstimate),
      jobStatus: card.jobStatus,
      completionNotes: card.completionNotes ?? ''
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.form.controls.bookingId.enable();
  }

  openDetail(card: JobCard): void {
    this.selectedCard.set(card);
  }

  closeDetail(): void {
    this.selectedCard.set(null);
  }

  transitionStatus(card: JobCard, next: JobCardStatus): void {
    this.api.updateJobCardStatus(card.jobCardId, next).subscribe({
      next: () => {
        this.toast.success(
          `Job Card JC-${card.jobCardId} updated`,
          `Moved to ${formatStatus(next)}${
            next === 'COMPLETED' || next === 'DELIVERED' || next === 'CANCELLED'
              ? ' · Technician released'
              : ''
          }`
        );
        this.load();
      },
      error: err => {
        this.toast.error('Transition rejected', extractApiError(err).message);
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
    const current = this.editing();
    const payload = {
      bookingId: current ? current.booking.bookingId : Number(raw.bookingId),
      technicianId: Number(raw.technicianId),
      openedDate: raw.openedDate,
      promisedDate: raw.promisedDate.trim() || null,
      labourEstimate: Number(raw.labourEstimate),
      jobStatus: current ? undefined : raw.jobStatus,
      completionNotes: raw.completionNotes.trim() || null
    };

    const req$ = current
      ? this.api.updateJobCard(current.jobCardId, payload)
      : this.api.createJobCard(payload);

    req$.subscribe({
      next: saved => {
        this.saving.set(false);
        this.closeModal();
        this.toast.success(
          current ? 'Job card updated' : 'Job card created',
          `JC-${saved.jobCardId} · ${saved.booking.vehicle.registrationNumber}`
        );
        this.selectedCard.set(saved);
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

  printCard(): void {
    window.print();
  }

  stepReached(current: JobCardStatus, step: JobCardStatus): 'done' | 'active' | 'todo' {
    if (current === 'CANCELLED') return 'todo';
    const order: JobCardStatus[] = ['OPEN', 'IN_PROGRESS', 'COMPLETED', 'DELIVERED'];
    const cIdx = current === 'ON_HOLD' ? 1 : order.indexOf(current);
    const sIdx = order.indexOf(step);
    if (sIdx < cIdx) return 'done';
    if (sIdx === cIdx) return 'active';
    return 'todo';
  }
}
