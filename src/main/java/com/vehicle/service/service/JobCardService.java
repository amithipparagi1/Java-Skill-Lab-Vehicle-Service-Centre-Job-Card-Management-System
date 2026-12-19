package com.vehicle.service.service;

import com.vehicle.service.api.dto.Requests.JobCardRequest;
import com.vehicle.service.domain.*;
import com.vehicle.service.exception.BusinessRuleException;
import com.vehicle.service.exception.ResourceNotFoundException;
import com.vehicle.service.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class JobCardService {
    private final JobCardRepository jobCards;
    private final BookingRepository bookings;
    private final TechnicianRepository technicians;

    public JobCardService(JobCardRepository jobCards, BookingRepository bookings, TechnicianRepository technicians) {
        this.jobCards = jobCards;
        this.bookings = bookings;
        this.technicians = technicians;
    }

    @Transactional(readOnly = true)
    public List<JobCard> findAll() { return jobCards.findAll(); }

    @Transactional(readOnly = true)
    public JobCard findById(Long id) {
        return jobCards.findById(id).orElseThrow(() -> new ResourceNotFoundException("Job card not found: " + id));
    }

    public JobCard create(JobCardRequest request) {
        if (jobCards.existsByBooking_BookingId(request.bookingId())) {
            throw new BusinessRuleException("A job card already exists for this booking");
        }
        ServiceBooking booking = bookings.findById(request.bookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Service booking not found: " + request.bookingId()));
        Technician technician = technicians.findById(request.technicianId())
                .orElseThrow(() -> new ResourceNotFoundException("Technician not found: " + request.technicianId()));
        if (technician.getAvailabilityStatus() == AvailabilityStatus.ON_LEAVE) {
            throw new BusinessRuleException("Selected technician is on leave");
        }

        JobCard card = new JobCard();
        card.setBooking(booking);
        card.setTechnician(technician);
        card.setOpenedDate(request.openedDate());
        card.setPromisedDate(request.promisedDate());
        card.setLabourEstimate(request.labourEstimate());
        card.setJobStatus(request.jobStatus() == null ? JobCardStatus.OPEN : request.jobStatus());
        card.setCompletionNotes(request.completionNotes());
        booking.setBookingStatus(BookingStatus.IN_PROGRESS);
        technician.setAvailabilityStatus(AvailabilityStatus.BUSY);
        return jobCards.save(card);
    }

    public JobCard update(Long id, JobCardRequest request) {
        JobCard card = findById(id);
        Technician technician = technicians.findById(request.technicianId())
                .orElseThrow(() -> new ResourceNotFoundException("Technician not found: " + request.technicianId()));
        if (technician.getAvailabilityStatus() == AvailabilityStatus.ON_LEAVE) {
            throw new BusinessRuleException("Selected technician is on leave");
        }
        card.setTechnician(technician);
        card.setOpenedDate(request.openedDate());
        card.setPromisedDate(request.promisedDate());
        card.setLabourEstimate(request.labourEstimate());
        card.setCompletionNotes(request.completionNotes());
        if (card.getJobStatus() == JobCardStatus.COMPLETED || card.getJobStatus() == JobCardStatus.DELIVERED) {
            technician.setAvailabilityStatus(AvailabilityStatus.AVAILABLE);
            card.getBooking().setBookingStatus(BookingStatus.valueOf(card.getJobStatus().name()));
        }
        return jobCards.save(card);
    }

    public void delete(Long id) {
        throw new BusinessRuleException("Job cards cannot be deleted");
    }

    public JobCard updateStatus(Long id, String status) {
        JobCardStatus next;
        try {
            next = JobCardStatus.valueOf(status.trim().toUpperCase().replace(' ', '_'));
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid job card status: " + status);
        }
        JobCard card = findById(id);
        if (card.getJobStatus() == JobCardStatus.DELIVERED || card.getJobStatus() == JobCardStatus.CANCELLED) {
            throw new BusinessRuleException("Terminal job card status cannot be changed");
        }
        if (next == JobCardStatus.COMPLETED && card.getJobStatus() != JobCardStatus.IN_PROGRESS) {
            throw new BusinessRuleException("Job card must be IN_PROGRESS before completion");
        }
        card.setJobStatus(next);
        card.getBooking().setBookingStatus(BookingStatus.valueOf(next.name()));
        if (next == JobCardStatus.COMPLETED || next == JobCardStatus.DELIVERED || next == JobCardStatus.CANCELLED) {
            card.getTechnician().setAvailabilityStatus(AvailabilityStatus.AVAILABLE);
        }
        return jobCards.save(card);
    }
}
