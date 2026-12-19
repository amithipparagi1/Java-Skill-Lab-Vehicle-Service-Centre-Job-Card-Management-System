package com.vehicle.service.repository;

import com.vehicle.service.domain.JobCard;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface JobCardRepository extends JpaRepository<JobCard, Long> {
    boolean existsByBooking_BookingId(Long bookingId);
    Optional<JobCard> findByBooking_BookingId(Long bookingId);
}
