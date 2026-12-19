package com.vehicle.service.repository;

import com.vehicle.service.domain.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    boolean existsByRegistrationNumberIgnoreCase(String registrationNumber);
    boolean existsByRegistrationNumberIgnoreCaseAndVehicleIdNot(String registrationNumber, Long vehicleId);
    Optional<Vehicle> findByRegistrationNumberIgnoreCase(String registrationNumber);
}
