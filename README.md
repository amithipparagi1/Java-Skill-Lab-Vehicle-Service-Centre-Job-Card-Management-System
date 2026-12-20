# Vehicle Service Centre Job Card Management System

A simple full-stack college project built with **Java Spring Boot 3** (backend) and **Angular 19** (frontend).

## Team
- **Backend (`src/`, `database/`)**: Harsha (`@harshavardhanai25`)
- **Frontend (`frontend/`)**: Amit (`@amithipparagi1`)

## How It Works (Simple Architecture)

```text
Angular Frontend (port 4200)
   └── ApiService (HttpClient calls /api/...)
         └── Spring Boot Backend (port 8080)
               ├── Controller  (handles HTTP GET / POST / PUT / PATCH / DELETE)
               ├── Service     (checks validation & business rules)
               ├── Repository  (JPA queries to database)
               └── Domain      (Entity classes / tables)
```

### Folder Structure
- `src/main/java/com/vehicle/service/` — Spring Boot backend
  - `api/` — 5 REST controllers (`CustomerController`, `VehicleController`, `TechnicianController`, `BookingController`, `JobCardController`)
  - `service/` — Business logic and status transition rules
  - `repository/` — Spring Data JPA interfaces
  - `domain/` — JPA entities (`Customer`, `Vehicle`, `Technician`, `ServiceBooking`, `JobCard`) and status enums
  - `exception/` — Clean JSON error responses (`GlobalExceptionHandler`)
- `database/` — MySQL `schema.sql` and `sample-data.sql`
- `frontend/src/app/` — Simple Angular 19 frontend
  - `models/models.ts` — TypeScript interfaces matching backend entities
  - `services/api.service.ts` — All HTTP calls in one file
  - `pages/` — 6 simple pages: `home`, `customers`, `vehicles`, `technicians`, `bookings`, `job-cards`

## How to Run Locally

### 1. Start the Backend (Spring Boot)
Quick mode with H2 in-memory database (no MySQL needed):
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=test
```
Or with MySQL (configure `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` or default `root` on `localhost:3306`):
```bash
mvn spring-boot:run
```
Backend runs on `http://localhost:8080`.

### 2. Start the Frontend (Angular)
Open a second terminal:
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:4200` in your browser. (`proxy.conf.json` forwards `/api` requests to `http://localhost:8080`.)

## REST API Summary
| Resource | Endpoint | Operations |
| --- | --- | --- |
| Customers | `/api/customers` | GET, POST, PUT, DELETE |
| Vehicles | `/api/vehicles` | GET, POST, PUT, DELETE |
| Technicians | `/api/technicians` | GET, POST, PUT, DELETE |
| Service Bookings | `/api/service-bookings` | GET, POST, PUT, PATCH `/{id}/status`, DELETE |
| Job Cards | `/api/job-cards` | GET, POST, PUT, PATCH `/{id}/status` (cannot delete) |
