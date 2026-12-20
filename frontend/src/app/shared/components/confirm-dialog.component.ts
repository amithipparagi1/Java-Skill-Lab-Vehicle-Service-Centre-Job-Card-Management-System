import { Component, inject } from '@angular/core';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (confirmService.state(); as s) {
      <div class="modal-backdrop no-print" (click)="confirmService.respond(false)">
        <div class="modal-dialog compact" role="alertdialog" aria-modal="true" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <h3 class="modal-title">{{ s.title }}</h3>
            </div>
            <button type="button" class="btn btn-ghost btn-icon" (click)="confirmService.respond(false)" aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <p style="color: var(--text-secondary); line-height: 1.55;">{{ s.message }}</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="confirmService.respond(false)">
              {{ s.cancelText }}
            </button>
            <button
              type="button"
              id="confirm-dialog-accept"
              class="btn"
              [class.btn-danger]="s.tone === 'danger'"
              [class.btn-primary]="s.tone === 'primary'"
              (click)="confirmService.respond(true)"
            >
              {{ s.confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  readonly confirmService = inject(ConfirmService);
}
