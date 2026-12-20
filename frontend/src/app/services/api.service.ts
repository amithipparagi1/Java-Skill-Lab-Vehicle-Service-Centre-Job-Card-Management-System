import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Customer, JobCard, ServiceBooking, Technician, Vehicle } from '../models/models';

// Single service calling all Spring Boot REST API endpoints.
// "/api" is forwarded to http://localhost:8080 by proxy.conf.json during `npm start`.
@Injectable({ providedIn: 'root' })
export class ApiService {
  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  // ---------- Customers ----------
  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.apiUrl}/customers`);
  }
  createCustomer(data: any): Observable<Customer> {
    return this.http.post<Customer>(`${this.apiUrl}/customers`, data);
  }
  updateCustomer(id: number, data: any): Observable<Customer> {
    return this.http.put<Customer>(`${this.apiUrl}/customers/${id}`, data);
  }
  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/customers/${id}`);
  }

  // ---------- Vehicles ----------
  getVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${this.apiUrl}/vehicles`);
  }
  createVehicle(data: any): Observable<Vehicle> {
    return this.http.post<Vehicle>(`${this.apiUrl}/vehicles`, data);
  }
  updateVehicle(id: number, data: any): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${this.apiUrl}/vehicles/${id}`, data);
  }
  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/vehicles/${id}`);
  }

  // ---------- Technicians ----------
  getTechnicians(): Observable<Technician[]> {
    return this.http.get<Technician[]>(`${this.apiUrl}/technicians`);
  }
  createTechnician(data: any): Observable<Technician> {
    return this.http.post<Technician>(`${this.apiUrl}/technicians`, data);
  }
  updateTechnician(id: number, data: any): Observable<Technician> {
    return this.http.put<Technician>(`${this.apiUrl}/technicians/${id}`, data);
  }
  deleteTechnician(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/technicians/${id}`);
  }

  // ---------- Service Bookings ----------
  getBookings(): Observable<ServiceBooking[]> {
    return this.http.get<ServiceBooking[]>(`${this.apiUrl}/service-bookings`);
  }
  createBooking(data: any): Observable<ServiceBooking> {
    return this.http.post<ServiceBooking>(`${this.apiUrl}/service-bookings`, data);
  }
  updateBooking(id: number, data: any): Observable<ServiceBooking> {
    return this.http.put<ServiceBooking>(`${this.apiUrl}/service-bookings/${id}`, data);
  }
  updateBookingStatus(id: number, status: string): Observable<ServiceBooking> {
    return this.http.patch<ServiceBooking>(`${this.apiUrl}/service-bookings/${id}/status`, { status });
  }
  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/service-bookings/${id}`);
  }

  // ---------- Job Cards (cannot be deleted per backend rule) ----------
  getJobCards(): Observable<JobCard[]> {
    return this.http.get<JobCard[]>(`${this.apiUrl}/job-cards`);
  }
  createJobCard(data: any): Observable<JobCard> {
    return this.http.post<JobCard>(`${this.apiUrl}/job-cards`, data);
  }
  updateJobCard(id: number, data: any): Observable<JobCard> {
    return this.http.put<JobCard>(`${this.apiUrl}/job-cards/${id}`, data);
  }
  updateJobCardStatus(id: number, status: string): Observable<JobCard> {
    return this.http.patch<JobCard>(`${this.apiUrl}/job-cards/${id}/status`, { status });
  }

  // Simple helper to read an error message from Spring Boot responses.
  getErrorMessage(err: any): string {
    if (err?.error?.fields) {
      return Object.entries(err.error.fields)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(', ');
    }
    if (err?.error?.message) {
      return err.error.message;
    }
    return 'Something went wrong. Please check if the backend server is running.';
  }
}
