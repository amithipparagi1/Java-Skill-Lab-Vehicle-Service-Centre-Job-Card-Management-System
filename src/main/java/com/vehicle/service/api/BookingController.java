package com.vehicle.service.api;

import com.vehicle.service.api.dto.Requests.BookingRequest;
import com.vehicle.service.api.dto.Requests.StatusRequest;
import com.vehicle.service.domain.ServiceBooking;
import com.vehicle.service.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping({"/api/service-bookings", "/api/bookings"})
public class BookingController {
    private final BookingService service;
    public BookingController(BookingService service) { this.service = service; }

    @GetMapping public List<ServiceBooking> all() { return service.findAll(); }
    @GetMapping("/{id}") public ServiceBooking one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<ServiceBooking> create(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public ServiceBooking update(@PathVariable Long id, @Valid @RequestBody BookingRequest request) {
        return service.update(id, request);
    }

    @PatchMapping("/{id}/status")
    public ServiceBooking status(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return service.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
