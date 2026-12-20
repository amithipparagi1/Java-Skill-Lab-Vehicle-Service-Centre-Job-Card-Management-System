import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import {
  Customer,
  JobCard,
  ServiceBooking,
  Technician,
  Vehicle,
  formatCurrencyINR,
  formatStatus,
  getAllowedJobCardTransitions
} from '../../core/models/api.models';
import { extractApiError } from '../../core/utils/error.util';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css'
})
export class OverviewComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly customers = signal<Customer[]>([]);
  readonly vehicles = signal<Vehicle[]>([]);
  readonly bookings = signal<ServiceBooking[]>([]);
  readonly technicians = signal<Technician[]>([]);
  readonly jobCards = signal<JobCard[]>([]);

  readonly formatStatus = formatStatus;
  readonly formatCurrency = formatCurrencyINR;
  readonly allowedTransitions = getAllowedJobCardTransitions;

  readonly jobCardBookingIds = computed(
    () => new Set(this.jobCards().map(jc => jc.booking.bookingId))
  );

  readonly activeJobCards = computed(() =>
    this.jobCards().filter(
      jc => jc.jobStatus === 'OPEN' || jc.jobStatus === 'IN_PROGRESS' || jc.jobStatus === 'ON_HOLD'
    )
  );

  readonly pendingBookings = computed(() =>
    this.bookings().filter(
      b =>
        !this.jobCardBookingIds().has(b.bookingId) &&
        b.bookingStatus !== 'CANCELLED' &&
        b.bookingStatus !== 'DELIVERED'
    )
  );

  readonly availableTechniciansCount = computed(
    () => this.technicians().filter(t => t.availabilityStatus === 'AVAILABLE').length
  );

  readonly completedJobCardsCount = computed(
    () =>
      this.jobCards().filter(
        jc => jc.jobStatus === 'COMPLETED' || jc.jobStatus === 'DELIVERED'
      ).length
  );

  readonly activeLabourTotal = computed(() =>
    this.activeJobCards().reduce((sum, jc) => sum + Number(jc.labourEstimate || 0), 0)
  );

  readonly totalLabourPipeline = computed(() =>
    this.jobCards()
      .filter(jc => jc.jobStatus !== 'CANCELLED')
      .reduce((sum, jc) => sum + Number(jc.labourEstimate || 0), 0)
  );

  readonly activeJobsByTech = computed(() => {
    const map = new Map<number, number>();
    for (const jc of this.activeJobCards()) {
      const id = jc.technician.technicianId;
      map.set(id, (map.get(id) ?? 0) + 1);
    }
    return map;
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      customers: this.api.getCustomers(),
      vehicles: this.api.getVehicles(),
      bookings: this.api.getBookings(),
      technicians: this.api.getTechnicians(),
      jobCards: this.api.getJobCards()
    }).subscribe({
      next: data => {
        this.customers.set(data.customers);
        this.vehicles.set(data.vehicles);
        this.bookings.set(data.bookings);
        this.technicians.set(data.technicians);
        this.jobCards.set(data.jobCards);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(extractApiError(err).message);
        this.loading.set(false);
      }
    });
  }

  advanceJobCard(card: JobCard, nextStatus: string): void {
    this.api.updateJobCardStatus(card.jobCardId, nextStatus).subscribe({
      next: () => {
        this.toast.success(
          `Job Card #${card.jobCardId} updated`,
          `Moved to ${formatStatus(nextStatus)}`
        );
        this.loadAll();
      },
      error: err => {
        this.toast.error('Status update failed', extractApiError(err).message);
      }
    });
  }

  primaryNextStatus(card: JobCard): string | null {
    if (card.jobStatus === 'OPEN') return 'IN_PROGRESS';
    if (card.jobStatus === 'IN_PROGRESS') return 'COMPLETED';
    if (card.jobStatus === 'ON_HOLD') return 'IN_PROGRESS';
    if (card.jobStatus === 'COMPLETED') return 'DELIVERED';
    return null;
  }

  primaryActionLabel(status: string): string {
    if (status === 'IN_PROGRESS') return 'Start Work';
    if (status === 'COMPLETED') return 'Mark Complete';
    if (status === 'DELIVERED') return 'Mark Delivered';
    return formatStatus(status);
  }
}
