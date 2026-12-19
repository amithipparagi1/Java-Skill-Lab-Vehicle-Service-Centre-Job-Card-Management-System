package com.vehicle.service.service;

import com.vehicle.service.api.dto.Requests.CustomerRequest;
import com.vehicle.service.domain.Customer;
import com.vehicle.service.exception.BusinessRuleException;
import com.vehicle.service.exception.ResourceNotFoundException;
import com.vehicle.service.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class CustomerService {
    private final CustomerRepository customers;

    public CustomerService(CustomerRepository customers) { this.customers = customers; }

    @Transactional(readOnly = true)
    public List<Customer> findAll() { return customers.findAll(); }

    @Transactional(readOnly = true)
    public Customer findById(Long id) {
        return customers.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
    }

    public Customer create(CustomerRequest request) {
        Customer customer = new Customer();
        apply(customer, request);
        return customers.save(customer);
    }

    public Customer update(Long id, CustomerRequest request) {
        Customer customer = findById(id);
        apply(customer, request);
        return customers.save(customer);
    }

    public void delete(Long id) {
        Customer customer = findById(id);
        if (!customer.getVehicles().isEmpty()) {
            throw new BusinessRuleException("Customer cannot be deleted because vehicles are registered");
        }
        customers.delete(customer);
    }

    private void apply(Customer customer, CustomerRequest request) {
        customer.setFullName(request.fullName().trim());
        customer.setPhone(request.phone().trim());
        customer.setEmail(request.email() == null ? null : request.email().trim());
        customer.setAddress(request.address());
    }
}
