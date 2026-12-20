// TypeScript models matching the Spring Boot backend entities.

export interface Customer {
  customerId?: number;
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
}

export interface Vehicle {
  vehicleId?: number;
  customer?: Customer;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  fuelType?: string;
}

export interface Technician {
  technicianId?: number;
  technicianCode: string;
  fullName: string;
  skillArea?: string;
  phone?: string;
  availabilityStatus: string; // AVAILABLE, BUSY, ON_LEAVE
}

export interface ServiceBooking {
  bookingId?: number;
  bookingNumber: string;
  vehicle?: Vehicle;
  bookingDate: string; // YYYY-MM-DD
  bookingStatus: string; // OPEN, IN_PROGRESS, ON_HOLD, COMPLETED, CANCELLED, DELIVERED
  description?: string;
}

export interface JobCard {
  jobCardId?: number;
  booking?: ServiceBooking;
  technician?: Technician;
  openedDate: string; // YYYY-MM-DD
  promisedDate?: string; // YYYY-MM-DD
  labourEstimate: number;
  jobStatus: string; // OPEN, IN_PROGRESS, ON_HOLD, COMPLETED, CANCELLED, DELIVERED
  completionNotes?: string;
}
