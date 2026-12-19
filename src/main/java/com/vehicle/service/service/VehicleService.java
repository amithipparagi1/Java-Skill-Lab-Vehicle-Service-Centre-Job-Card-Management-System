package com.vehicle.service.service;

import com.vehicle.service.api.dto.Requests.VehicleRequest;
import com.vehicle.service.domain.Vehicle;
import com.vehicle.service.exception.BusinessRuleException;
import com.vehicle.service.exception.DuplicateResourceException;
import com.vehicle.service.exception.ResourceNotFoundException;
import com.vehicle.service.repository.CustomerRepository;
import com.vehicle.service.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class VehicleService {
    private final VehicleRepository vehicles;
    private final CustomerRepository customers;

    public VehicleService(VehicleRepository vehicles, CustomerRepository customers) {
        this.vehicles = vehicles;
        this.customers = customers;
    }

    @Transactional(readOnly = true)
    public List<Vehicle> findAll() { return vehicles.findAll(); }

    @Transactional(readOnly = true)
    public Vehicle findById(Long id) {
        return vehicles.findById(id).orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + id));
    }

    public Vehicle create(VehicleRequest request) {
        if (vehicles.existsByRegistrationNumberIgnoreCase(request.registrationNumber().trim())) {
            throw new DuplicateResourceException("Vehicle registration number already exists");
        }
        Vehicle vehicle = new Vehicle();
        vehicle.setCustomer(customers.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + request.customerId())));
        apply(vehicle, request);
        return vehicles.save(vehicle);
    }

    public Vehicle update(Long id, VehicleRequest request) {
        Vehicle vehicle = findById(id);
        if (vehicles.existsByRegistrationNumberIgnoreCaseAndVehicleIdNot(request.registrationNumber().trim(), id)) {
            throw new DuplicateResourceException("Vehicle registration number already exists");
        }
        vehicle.setCustomer(customers.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + request.customerId())));
        apply(vehicle, request);
        return vehicles.save(vehicle);
    }

    public void delete(Long id) {
        Vehicle vehicle = findById(id);
        if (!vehicle.getVehicleId().equals(id)) throw new BusinessRuleException("Invalid vehicle");
        // Bookings are checked by repository through referential integrity.
        vehicles.delete(vehicle);
    }

    private void apply(Vehicle vehicle, VehicleRequest request) {
        vehicle.setRegistrationNumber(request.registrationNumber().trim().toUpperCase());
        vehicle.setMake(request.make().trim());
        vehicle.setModel(request.model().trim());
        vehicle.setYear(request.year());
        vehicle.setFuelType(request.fuelType());
    }
}
