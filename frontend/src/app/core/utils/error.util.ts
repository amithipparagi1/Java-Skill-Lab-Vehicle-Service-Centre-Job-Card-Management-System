import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorBody } from '../models/api.models';

export interface ParsedApiError {
  message: string;
  fields: Record<string, string>;
  status: number;
}

export function extractApiError(err: unknown): ParsedApiError {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return {
        status: 0,
        message: 'Cannot reach the Spring Boot backend on port 8080. Make sure the backend server is running.',
        fields: {}
      };
    }
    const body = err.error as ApiErrorBody | string | null;
    if (body && typeof body === 'object') {
      const fields = body.fields ?? {};
      const fieldMessages = Object.entries(fields)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
      return {
        status: err.status,
        message: fieldMessages || body.message || body.error || `Request failed (${err.status})`,
        fields
      };
    }
    if (typeof body === 'string' && body.trim()) {
      return { status: err.status, message: body, fields: {} };
    }
    return {
      status: err.status,
      message: err.message || `Request failed (${err.status})`,
      fields: {}
    };
  }
  return {
    status: 500,
    message: err instanceof Error ? err.message : 'An unexpected error occurred',
    fields: {}
  };
}
