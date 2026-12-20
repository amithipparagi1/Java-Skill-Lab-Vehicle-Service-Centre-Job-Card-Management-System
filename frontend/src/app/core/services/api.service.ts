import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  BookingRequest,
  Customer,
  CustomerRequest,
  JobCard,
  JobCardRequest,
  ServiceBooking,
  Technician,
  TechnicianRequest,
  Vehicle,
  VehicleRequest
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // Customers — /api/customers
  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.base}/customers`);
  }
  getCustomer(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.base}/customers/${id}`);
  }
  createCustomer(payload: CustomerRequest): Observable<Customer> {
    return this.http.post<Customer>(`${this.base}/customers`, payload);
  }
  updateCustomer(id: number, payload: CustomerRequest): Observable<Customer> {
    return this.http.put<Customer>(`${this.base}/customers/${id}`, payload);
  }
  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/customers/${id}`);
  }

  // Vehicles — /api/vehicles
  getVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${this.base}/vehicles`);
  }
  getVehicle(id: number): Observable<Vehicle> {
    return this.http.get<Vehicle>(`${this.base}/vehicles/${id}`);
  }
  createVehicle(payload: VehicleRequest): Observable<Vehicle> {
    return this.http.post<Vehicle>(`${this.base}/vehicles`, payload);
  }
  updateVehicle(id: number, payload: VehicleRequest): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${this.base}/vehicles/${id}`, payload);
  }
  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/vehicles/${id}`);
  }

  // Service Bookings — /api/service-bookings (aliased to /api/bookings on backend)
  getBookings(): Observable<ServiceBooking[]> {
    return this.http.get<ServiceBooking[]>(`${this.base}/service-bookings`);
  }
  getBooking(id: number): Observable<ServiceBooking> {
    return this.http.get<ServiceBooking>(`${this.base}/service-bookings/${id}`);
  }
  createBooking(payload: BookingRequest): Observable<ServiceBooking> {
    return this.http.post<ServiceBooking>(`${this.base}/service-bookings`, payload);
  }
  updateBooking(id: number, payload: BookingRequest): Observable<ServiceBooking> {
    return this.http.put<ServiceBooking>(`${this.base}/service-bookings/${id}`, payload);
  }
  updateBookingStatus(id: number, status: string): Observable<ServiceBooking> {
    return this.http.patch<ServiceBooking>(`${this.base}/service-bookings/${id}/status`, { status });
  }
  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/service-bookings/${id}`);
  }

  // Technicians — /api/technicians
  getTechnicians(): Observable<Technician[]> {
    return this.http.get<Technician[]>(`${this.base}/technicians`);
  }
  getTechnician(id: number): Observable<Technician> {
    return this.http.get<Technician>(`${this.base}/technicians/${id}`);
  }
  createTechnician(payload: TechnicianRequest): Observable<Technician> {
    return this.http.post<Technician>(`${this.base}/technicians`, payload);
  }
  updateTechnician(id: number, payload: TechnicianRequest): Observable<Technician> {
    return this.http.put<Technician>(`${this.base}/technicians/${id}`, payload);
  }
  deleteTechnician(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/technicians/${id}`);
  }

  // Job Cards — /api/job-cards (no delete per backend rule)
  getJobCards(): Observable<JobCard[]> {
    return this.http.get<JobCard[]>(`${this.base}/job-cards`);
  }
  getJobCard(id: number): Observable<JobCard> {
    return this.http.get<JobCard>(`${this.base}/job-cards/${id}`);
  }
  createJobCard(payload: JobCardRequest): Observable<JobCard> {
    return this.http.post<JobCard>(`${this.base}/job-cards`, payload);
  }
  updateJobCard(id: number, payload: JobCardRequest): Observable<JobCard> {
    return this.http.put<JobCard>(`${this.base}/job-cards/${id}`, payload);
  }
  updateJobCardStatus(id: number, status: string): Observable<JobCard> {
    return this.http.patch<JobCard>(`${this.base}/job-cards/${id}/status`, { status });
  }
}
