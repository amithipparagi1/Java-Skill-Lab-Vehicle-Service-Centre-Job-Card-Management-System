package com.vehicle.service.service;

import com.vehicle.service.api.dto.Requests.BookingRequest;
import com.vehicle.service.domain.*;
import com.vehicle.service.exception.BusinessRuleException;
import com.vehicle.service.exception.DuplicateResourceException;
import com.vehicle.service.exception.ResourceNotFoundException;
import com.vehicle.service.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class BookingService {
    private final BookingRepository bookings;
    private final VehicleRepository vehicles;
    private final JobCardRepository jobCards;

    public BookingService(BookingRepository bookings, VehicleRepository vehicles, JobCardRepository jobCards) {
        this.bookings = bookings;
        this.vehicles = vehicles;
        this.jobCards = jobCards;
    }

    @Transactional(readOnly = true)
    public List<ServiceBooking> findAll() { return bookings.findAll(); }

    @Transactional(readOnly = true)
    public ServiceBooking findById(Long id) {
        return bookings.findById(id).orElseThrow(() -> new ResourceNotFoundException("Service booking not found: " + id));
    }

    public ServiceBooking create(BookingRequest request) {
        if (bookings.existsByBookingNumber(request.bookingNumber().trim())) {
            throw new DuplicateResourceException("Booking number already exists");
        }
        Vehicle vehicle = vehicles.findById(request.vehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + request.vehicleId()));
        ServiceBooking booking = new ServiceBooking();
        booking.setVehicle(vehicle);
        apply(booking, request);
        booking.setBookingStatus(BookingStatus.OPEN);
        return bookings.save(booking);
    }

    public ServiceBooking update(Long id, BookingRequest request) {
        ServiceBooking booking = findById(id);
        if (jobCards.existsByBooking_BookingId(id) && request.bookingStatus() == BookingStatus.CANCELLED) {
            throw new BusinessRuleException("A booking with a job card cannot be cancelled");
        }
        Vehicle vehicle = vehicles.findById(request.vehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + request.vehicleId()));
        booking.setVehicle(vehicle);
        apply(booking, request);
        return bookings.save(booking);
    }

    public void delete(Long id) {
        ServiceBooking booking = findById(id);
        if (jobCards.existsByBooking_BookingId(id)) {
            throw new BusinessRuleException("A booking with a job card cannot be deleted");
        }
        bookings.delete(booking);
    }

    public ServiceBooking updateStatus(Long id, String status) {
        BookingStatus next;
        try {
            next = BookingStatus.valueOf(status.trim().toUpperCase().replace(' ', '_'));
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid booking status: " + status);
        }
        ServiceBooking booking = findById(id);
        validateTransition(booking.getBookingStatus(), next);
        booking.setBookingStatus(next);
        jobCards.findByBooking_BookingId(id).ifPresent(jobCard -> jobCard.setJobStatus(JobCardStatus.valueOf(next.name())));
        return bookings.save(booking);
    }

    private void validateTransition(BookingStatus current, BookingStatus next) {
        if (current == BookingStatus.CANCELLED || current == BookingStatus.DELIVERED) {
            throw new BusinessRuleException("Terminal booking status cannot be changed");
        }
        if (next == BookingStatus.DELIVERED && current != BookingStatus.COMPLETED) {
            throw new BusinessRuleException("Booking must be COMPLETED before delivery");
        }
        if (next == BookingStatus.COMPLETED && current != BookingStatus.IN_PROGRESS && current != BookingStatus.ON_HOLD) {
            throw new BusinessRuleException("Booking must be IN_PROGRESS or ON_HOLD before completion");
        }
        if (next == BookingStatus.IN_PROGRESS && current != BookingStatus.OPEN) {
            throw new BusinessRuleException("Booking can enter IN_PROGRESS only from OPEN");
        }
    }

    private void apply(ServiceBooking booking, BookingRequest request) {
        booking.setBookingNumber(request.bookingNumber().trim());
        booking.setBookingDate(request.bookingDate());
        booking.setDescription(request.description());
    }
}
