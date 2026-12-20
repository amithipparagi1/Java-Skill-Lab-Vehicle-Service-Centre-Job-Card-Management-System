import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack" aria-live="polite" aria-atomic="false">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item" [class]="'toast-item toast-' + toast.kind" role="status">
          <div class="toast-dot"></div>
          <div class="toast-body">
            <div class="toast-title">{{ toast.title }}</div>
            @if (toast.message) {
              <div class="toast-msg">{{ toast.message }}</div>
            }
          </div>
          <button
            type="button"
            class="toast-close"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Dismiss notification"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      right: 20px;
      top: 76px;
      z-index: 250;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 390px;
      width: calc(100vw - 40px);
      pointer-events: none;
    }
    .toast-item {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 11px;
      padding: 13px 14px;
      background: #14191f;
      color: #f3f5f7;
      border-radius: 10px;
      border: 1px solid #2a333e;
      box-shadow: 0 12px 32px rgba(10, 14, 18, 0.28);
      animation: toastIn 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes toastIn {
      from { opacity: 0; transform: translateY(10px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .toast-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      margin-top: 5px;
      flex-shrink: 0;
      background: #8b96a3;
    }
    .toast-success .toast-dot { background: #26b89a; }
    .toast-error .toast-dot { background: #ef5350; }
    .toast-warning .toast-dot { background: #f2a13c; }
    .toast-info .toast-dot { background: #5a9cf5; }
    .toast-body { flex: 1; min-width: 0; }
    .toast-title { font-size: 13.5px; font-weight: 600; line-height: 1.3; }
    .toast-msg { font-size: 12.5px; color: #b5bec7; margin-top: 2px; line-height: 1.4; }
    .toast-close {
      background: transparent;
      border: none;
      color: #8b96a3;
      cursor: pointer;
      padding: 2px;
      display: flex;
      border-radius: 4px;
    }
    .toast-close:hover { color: #ffffff; background: rgba(255,255,255,0.08); }
    .toast-close svg { width: 15px; height: 15px; }
  `]
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
