package com.vehicle.service.api.dto;

import com.vehicle.service.domain.AvailabilityStatus;
import com.vehicle.service.domain.BookingStatus;
import com.vehicle.service.domain.JobCardStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class Requests {
    private Requests() {}

    public record CustomerRequest(
            @NotBlank String fullName,
            @NotBlank String phone,
            @Email String email,
            String address) {}

    public record VehicleRequest(
            @NotNull Long customerId,
            @NotBlank String registrationNumber,
            @NotBlank String make,
            @NotBlank String model,
            @Min(1886) @Max(2100) int year,
            String fuelType) {}

    public record BookingRequest(
            @NotBlank String bookingNumber,
            @NotNull Long vehicleId,
            @NotNull LocalDate bookingDate,
            BookingStatus bookingStatus,
            String description) {}

    public record TechnicianRequest(
            @NotBlank String technicianCode,
            @NotBlank String fullName,
            String skillArea,
            String phone,
            AvailabilityStatus availabilityStatus) {}

    public record JobCardRequest(
            @NotNull Long bookingId,
            @NotNull Long technicianId,
            @NotNull LocalDate openedDate,
            LocalDate promisedDate,
            @NotNull @DecimalMin(value = "0.01", inclusive = true) BigDecimal labourEstimate,
            JobCardStatus jobStatus,
            String completionNotes) {}

    public record StatusRequest(
            @NotNull String status) {}
}
