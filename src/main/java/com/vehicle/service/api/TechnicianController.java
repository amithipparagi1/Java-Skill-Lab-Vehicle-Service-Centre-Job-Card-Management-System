package com.vehicle.service.api;

import com.vehicle.service.api.dto.Requests.TechnicianRequest;
import com.vehicle.service.domain.Technician;
import com.vehicle.service.service.TechnicianService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/technicians")
public class TechnicianController {
    private final TechnicianService service;
    public TechnicianController(TechnicianService service) { this.service = service; }

    @GetMapping public List<Technician> all() { return service.findAll(); }
    @GetMapping("/{id}") public Technician one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Technician> create(@Valid @RequestBody TechnicianRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public Technician update(@PathVariable Long id, @Valid @RequestBody TechnicianRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
