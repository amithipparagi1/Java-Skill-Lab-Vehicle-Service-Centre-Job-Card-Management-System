import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { CustomersComponent } from './pages/customers/customers.component';
import { VehiclesComponent } from './pages/vehicles/vehicles.component';
import { TechniciansComponent } from './pages/technicians/technicians.component';
import { BookingsComponent } from './pages/bookings/bookings.component';
import { JobCardsComponent } from './pages/job-cards/job-cards.component';

// Simple route table connecting URLs to page components.
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'vehicles', component: VehiclesComponent },
  { path: 'technicians', component: TechniciansComponent },
  { path: 'bookings', component: BookingsComponent },
  { path: 'job-cards', component: JobCardsComponent },
  { path: '**', redirectTo: '' }
];
