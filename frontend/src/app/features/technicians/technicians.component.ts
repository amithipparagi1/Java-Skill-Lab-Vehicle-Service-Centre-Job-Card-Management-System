import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmService } from '../../core/services/confirm.service';
import {
  ALL_AVAILABILITY_STATUSES,
  AvailabilityStatus,
  JobCard,
  Technician,
  formatStatus
} from '../../core/models/api.models';
import { extractApiError } from '../../core/utils/error.util';

@Component({
  selector: 'app-technicians',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './technicians.component.html',
  styleUrl: './technicians.component.css'
})
export class TechniciansComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly statuses = ALL_AVAILABILITY_STATUSES;
  readonly formatStatus = formatStatus;

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly technicians = signal<Technician[]>([]);
  readonly jobCards = signal<JobCard[]>([]);
  readonly search = signal('');
  readonly statusFilter = signal<'ALL' | AvailabilityStatus>('ALL');
  readonly modalOpen = signal(false);
  readonly editing = signal<Technician | null>(null);
  readonly formError = signal<string | null>(null);
  readonly fieldErrors = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group({
    technicianCode: ['', [Validators.required, Validators.maxLength(50)]],
    fullName: ['', [Validators.required, Validators.maxLength(255)]],
    skillArea: ['', [Validators.maxLength(255)]],
    phone: ['', [Validators.maxLength(50)]],
    availabilityStatus: ['AVAILABLE' as AvailabilityStatus, [Validators.required]]
  });

  readonly activeJobsCountMap = computed(() => {
    const map = new Map<number, number>();
    for (const jc of this.jobCards()) {
      if (jc.jobStatus === 'OPEN' || jc.jobStatus === 'IN_PROGRESS' || jc.jobStatus === 'ON_HOLD') {
        const tid = jc.technician.technicianId;
        map.set(tid, (map.get(tid) ?? 0) + 1);
      }
    }
    return map;
  });

  readonly countByStatus = computed(() => {
    const counts: Record<string, number> = { AVAILABLE: 0, BUSY: 0, ON_LEAVE: 0 };
    for (const t of this.technicians()) {
      counts[t.availabilityStatus] = (counts[t.availabilityStatus] ?? 0) + 1;
    }
    return counts;
  });

  readonly filteredTechnicians = computed(() => {
    const q = this.search().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.technicians().filter(t => {
      if (filter !== 'ALL' && t.availabilityStatus !== filter) return false;
      if (!q) return true;
      return (
        t.technicianCode.toLowerCase().includes(q) ||
        t.fullName.toLowerCase().includes(q) ||
        (t.skillArea ?? '').toLowerCase().includes(q) ||
        (t.phone ?? '').toLowerCase().includes(q)
      );
    });
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      technicians: this.api.getTechnicians(),
      jobCards: this.api.getJobCards()
    }).subscribe({
      next: res => {
        this.technicians.set(res.technicians);
        this.jobCards.set(res.jobCards);
        this.loading.set(false);
      },
      error: err => {
        this.toast.error('Failed to load technicians', extractApiError(err).message);
        this.loading.set(false);
      }
    });
  }

  onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  private suggestCode(): string {
    const next = this.technicians().length + 1;
    return `TECH-${String(next).padStart(3, '0')}`;
  }

  openCreate(): void {
    this.editing.set(null);
    this.formError.set(null);
    this.fieldErrors.set({});
    this.form.reset({
      technicianCode: this.suggestCode(),
      fullName: '',
      skillArea: '',
      phone: '',
      availabilityStatus: 'AVAILABLE'
    });
    this.modalOpen.set(true);
  }

  openEdit(tech: Technician): void {
    this.editing.set(tech);
    this.formError.set(null);
    this.fieldErrors.set({});
    this.form.reset({
      technicianCode: tech.technicianCode,
      fullName: tech.fullName,
      skillArea: tech.skillArea ?? '',
      phone: tech.phone ?? '',
      availabilityStatus: tech.availabilityStatus
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  quickSetAvailability(tech: Technician, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as AvailabilityStatus;
    if (status === tech.availabilityStatus) return;

    this.api
      .updateTechnician(tech.technicianId, {
        technicianCode: tech.technicianCode,
        fullName: tech.fullName,
        skillArea: tech.skillArea,
        phone: tech.phone,
        availabilityStatus: status
      })
      .subscribe({
        next: () => {
          this.toast.success(
            `${tech.fullName} updated`,
            `Availability set to ${formatStatus(status)}`
          );
          this.load();
        },
        error: err => {
          this.toast.error('Update failed', extractApiError(err).message);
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
      technicianCode: raw.technicianCode.trim().toUpperCase(),
      fullName: raw.fullName.trim(),
      skillArea: raw.skillArea.trim() || null,
      phone: raw.phone.trim() || null,
      availabilityStatus: raw.availabilityStatus
    };

    const current = this.editing();
    const req$ = current
      ? this.api.updateTechnician(current.technicianId, payload)
      : this.api.createTechnician(payload);

    req$.subscribe({
      next: saved => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(
          current ? 'Technician updated' : 'Technician added',
          `${saved.technicianCode} · ${saved.fullName}`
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

  async deleteTechnician(tech: Technician): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete technician?',
      message: `Remove ${tech.fullName} (${tech.technicianCode})? Technicians assigned to existing job cards cannot be deleted.`,
      confirmText: 'Delete Technician',
      tone: 'danger'
    });
    if (!ok) return;

    this.api.deleteTechnician(tech.technicianId).subscribe({
      next: () => {
        this.toast.success('Technician deleted', tech.fullName);
        this.load();
      },
      error: err => {
        this.toast.error('Cannot delete technician', extractApiError(err).message);
      }
    });
  }
}
