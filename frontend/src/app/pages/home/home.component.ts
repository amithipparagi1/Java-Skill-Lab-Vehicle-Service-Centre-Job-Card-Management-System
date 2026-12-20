import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

// Simple dashboard page showing counts from each backend API.
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  customerCount = 0;
  vehicleCount = 0;
  technicianCount = 0;
  bookingCount = 0;
  jobCardCount = 0;
  error = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadCounts();
  }

  loadCounts(): void {
    this.error = '';

    this.api.getCustomers().subscribe({
      next: data => (this.customerCount = data.length),
      error: err => (this.error = this.api.getErrorMessage(err))
    });

    this.api.getVehicles().subscribe({
      next: data => (this.vehicleCount = data.length)
    });

    this.api.getTechnicians().subscribe({
      next: data => (this.technicianCount = data.length)
    });

    this.api.getBookings().subscribe({
      next: data => (this.bookingCount = data.length)
    });

    this.api.getJobCards().subscribe({
      next: data => (this.jobCardCount = data.length)
    });
  }
}
