import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/overview/overview.component').then(m => m.OverviewComponent),
    title: 'Overview — BayTrack Service Centre'
  },
  {
    path: 'job-cards',
    loadComponent: () =>
      import('./features/job-cards/job-cards.component').then(m => m.JobCardsComponent),
    title: 'Job Cards — BayTrack Service Centre'
  },
  {
    path: 'bookings',
    loadComponent: () =>
      import('./features/bookings/bookings.component').then(m => m.BookingsComponent),
    title: 'Service Bookings — BayTrack Service Centre'
  },
  {
    path: 'customers',
    loadComponent: () =>
      import('./features/customers/customers.component').then(m => m.CustomersComponent),
    title: 'Customers — BayTrack Service Centre'
  },
  {
    path: 'vehicles',
    loadComponent: () =>
      import('./features/vehicles/vehicles.component').then(m => m.VehiclesComponent),
    title: 'Vehicles — BayTrack Service Centre'
  },
  {
    path: 'technicians',
    loadComponent: () =>
      import('./features/technicians/technicians.component').then(m => m.TechniciansComponent),
    title: 'Technicians — BayTrack Service Centre'
  },
  { path: '**', redirectTo: '' }
];
