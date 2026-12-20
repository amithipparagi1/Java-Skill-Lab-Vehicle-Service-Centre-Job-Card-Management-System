export type AvailabilityStatus = 'AVAILABLE' | 'BUSY' | 'ON_LEAVE';

export type BookingStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DELIVERED';

export type JobCardStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DELIVERED';

export interface Customer {
  customerId: number;
  fullName: string;
  phone: string;
  email: string | null;
  address: string | null;
}

export interface CustomerRequest {
  fullName: string;
  phone: string;
  email?: string | null;
  address?: string | null;
}

export interface Vehicle {
  vehicleId: number;
  customer?: Customer | null;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType: string | null;
}

export interface VehicleRequest {
  customerId: number;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType?: string | null;
}

export interface ServiceBooking {
  bookingId: number;
  bookingNumber: string;
  vehicle: Vehicle;
  bookingDate: string;
  bookingStatus: BookingStatus;
  description: string | null;
}

export interface BookingRequest {
  bookingNumber: string;
  vehicleId: number;
  bookingDate: string;
  bookingStatus?: BookingStatus;
  description?: string | null;
}

export interface Technician {
  technicianId: number;
  technicianCode: string;
  fullName: string;
  skillArea: string | null;
  phone: string | null;
  availabilityStatus: AvailabilityStatus;
}

export interface TechnicianRequest {
  technicianCode: string;
  fullName: string;
  skillArea?: string | null;
  phone?: string | null;
  availabilityStatus?: AvailabilityStatus;
}

export interface JobCard {
  jobCardId: number;
  booking: ServiceBooking;
  technician: Technician;
  openedDate: string;
  promisedDate: string | null;
  labourEstimate: number;
  jobStatus: JobCardStatus;
  completionNotes: string | null;
}

export interface JobCardRequest {
  bookingId: number;
  technicianId: number;
  openedDate: string;
  promisedDate?: string | null;
  labourEstimate: number;
  jobStatus?: JobCardStatus;
  completionNotes?: string | null;
}

export interface StatusRequest {
  status: string;
}

export interface ApiErrorBody {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  fields?: Record<string, string>;
}

export const ALL_WORKFLOW_STATUSES: JobCardStatus[] = [
  'OPEN',
  'IN_PROGRESS',
  'ON_HOLD',
  'COMPLETED',
  'DELIVERED',
  'CANCELLED'
];

export const ALL_AVAILABILITY_STATUSES: AvailabilityStatus[] = [
  'AVAILABLE',
  'BUSY',
  'ON_LEAVE'
];

export const FUEL_TYPES = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid', 'LPG'];

export function formatStatus(status: string | null | undefined): string {
  if (!status) return '—';
  return status
    .toLowerCase()
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function formatCurrencyINR(value: number | null | undefined): string {
  const num = Number(value ?? 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number.isFinite(num) ? num : 0);
}

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Valid next transitions mirroring BookingService.validateTransition exactly.
 */
export function getAllowedBookingTransitions(current: BookingStatus): BookingStatus[] {
  if (current === 'CANCELLED' || current === 'DELIVERED') {
    return [];
  }
  const options: BookingStatus[] = [];
  if (current === 'OPEN') {
    options.push('IN_PROGRESS', 'ON_HOLD', 'CANCELLED');
  } else if (current === 'IN_PROGRESS') {
    options.push('ON_HOLD', 'COMPLETED', 'CANCELLED');
  } else if (current === 'ON_HOLD') {
    options.push('COMPLETED', 'OPEN', 'CANCELLED');
  } else if (current === 'COMPLETED') {
    options.push('DELIVERED', 'CANCELLED');
  }
  return options;
}

/**
 * Valid next transitions mirroring JobCardService.updateStatus exactly.
 * Note: JobCardService requires current status IN_PROGRESS before COMPLETED.
 */
export function getAllowedJobCardTransitions(current: JobCardStatus): JobCardStatus[] {
  if (current === 'CANCELLED' || current === 'DELIVERED') {
    return [];
  }
  if (current === 'OPEN') {
    return ['IN_PROGRESS', 'ON_HOLD', 'CANCELLED'];
  }
  if (current === 'IN_PROGRESS') {
    return ['ON_HOLD', 'COMPLETED', 'CANCELLED'];
  }
  if (current === 'ON_HOLD') {
    return ['IN_PROGRESS', 'CANCELLED'];
  }
  if (current === 'COMPLETED') {
    return ['DELIVERED', 'CANCELLED'];
  }
  return [];
}
