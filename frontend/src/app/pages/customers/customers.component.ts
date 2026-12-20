import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Customer } from '../../models/models';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.component.html'
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  form: Customer = { fullName: '', phone: '', email: '', address: '' };
  editingId: number | null = null;
  message = '';
  error = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.api.getCustomers().subscribe({
      next: data => (this.customers = data),
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  saveCustomer(): void {
    this.message = '';
    this.error = '';

    const payload = {
      fullName: this.form.fullName.trim(),
      phone: this.form.phone.trim(),
      email: this.form.email?.trim() || null,
      address: this.form.address?.trim() || null
    };

    const request = this.editingId
      ? this.api.updateCustomer(this.editingId, payload)
      : this.api.createCustomer(payload);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Customer updated!' : 'Customer added!';
        this.resetForm();
        this.loadCustomers();
      },
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  editCustomer(customer: Customer): void {
    this.editingId = customer.customerId!;
    this.form = {
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || ''
    };
    this.message = '';
    this.error = '';
  }

  deleteCustomer(id: number): void {
    if (!confirm('Delete this customer?')) return;
    this.message = '';
    this.error = '';

    this.api.deleteCustomer(id).subscribe({
      next: () => {
        this.message = 'Customer deleted.';
        this.loadCustomers();
      },
      error: err => (this.error = this.api.getErrorMessage(err))
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = { fullName: '', phone: '', email: '', address: '' };
  }
}
