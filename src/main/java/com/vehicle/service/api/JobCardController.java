package com.vehicle.service.api;

import com.vehicle.service.api.dto.Requests.JobCardRequest;
import com.vehicle.service.api.dto.Requests.StatusRequest;
import com.vehicle.service.domain.JobCard;
import com.vehicle.service.service.JobCardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/job-cards")
public class JobCardController {
    private final JobCardService service;
    public JobCardController(JobCardService service) { this.service = service; }

    @GetMapping public List<JobCard> all() { return service.findAll(); }
    @GetMapping("/{id}") public JobCard one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<JobCard> create(@Valid @RequestBody JobCardRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public JobCard update(@PathVariable Long id, @Valid @RequestBody JobCardRequest request) {
        return service.update(id, request);
    }

    @PatchMapping("/{id}/status")
    public JobCard status(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return service.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
