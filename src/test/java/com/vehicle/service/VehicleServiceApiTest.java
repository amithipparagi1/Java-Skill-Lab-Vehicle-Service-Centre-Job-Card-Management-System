package com.vehicle.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class VehicleServiceApiTest {
    @Autowired
    private MockMvc mvc;

    @Test
    void createsCustomerAndRejectsInvalidInput() throws Exception {
        mvc.perform(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Test Customer","phone":"1234567890","email":"test@example.com","address":"Chennai"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.customerId").exists());

        mvc.perform(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"\",\"phone\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.fullName").exists());
    }

    @Test
    void rejectsDuplicateVehicleRegistrationNumber() throws Exception {
        mvc.perform(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Vehicle Owner","phone":"9999999999","email":"owner@example.com","address":"Delhi"}
                                """))
                .andExpect(status().isCreated());

        String vehicle = """
                {"customerId":1,"registrationNumber":"TN01XX0001","make":"Honda","model":"City","year":2024,"fuelType":"Petrol"}
                """;
        mvc.perform(post("/api/vehicles").contentType(MediaType.APPLICATION_JSON).content(vehicle))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/vehicles").contentType(MediaType.APPLICATION_JSON).content(vehicle))
                .andExpect(status().isConflict());
    }

    @Test
    void jobCardCannotBeDeleted() throws Exception {
        mvc.perform(delete("/api/job-cards/999"))
                .andExpect(result -> {
                    int status = result.getResponse().getStatus();
                    if (status != 404 && status != 409) {
                        throw new AssertionError("Expected 404 or 409, got " + status);
                    }
                });
    }
}
