package com.vehicle.service.repository;

import com.vehicle.service.domain.ServiceBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<ServiceBooking, Long> {
    Optional<ServiceBooking> findByBookingNumber(String bookingNumber);
    boolean existsByBookingNumber(String bookingNumber);
}
