package com.vehicle.service.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "job_cards")
public class JobCard {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long jobCardId;

    @OneToOne(optional = false)
    @JoinColumn(name = "bookingId", nullable = false, unique = true)
    private ServiceBooking booking;

    @ManyToOne(optional = false)
    @JoinColumn(name = "technicianId", nullable = false)
    private Technician technician;

    @Column(nullable = false)
    private LocalDate openedDate;

    private LocalDate promisedDate;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal labourEstimate = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JobCardStatus jobStatus = JobCardStatus.OPEN;

    @Column(length = 2000)
    private String completionNotes;

    public Long getJobCardId() { return jobCardId; }
    public void setJobCardId(Long jobCardId) { this.jobCardId = jobCardId; }
    public ServiceBooking getBooking() { return booking; }
    public void setBooking(ServiceBooking booking) { this.booking = booking; }
    public Technician getTechnician() { return technician; }
    public void setTechnician(Technician technician) { this.technician = technician; }
    public LocalDate getOpenedDate() { return openedDate; }
    public void setOpenedDate(LocalDate openedDate) { this.openedDate = openedDate; }
    public LocalDate getPromisedDate() { return promisedDate; }
    public void setPromisedDate(LocalDate promisedDate) { this.promisedDate = promisedDate; }
    public BigDecimal getLabourEstimate() { return labourEstimate; }
    public void setLabourEstimate(BigDecimal labourEstimate) { this.labourEstimate = labourEstimate; }
    public JobCardStatus getJobStatus() { return jobStatus; }
    public void setJobStatus(JobCardStatus jobStatus) { this.jobStatus = jobStatus; }
    public String getCompletionNotes() { return completionNotes; }
    public void setCompletionNotes(String completionNotes) { this.completionNotes = completionNotes; }
}
