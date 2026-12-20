# Vehicle Service Centre Job Card Management System

Full-stack Vehicle Service Centre & Job Card Management System built with **Java Spring Boot 3** (backend REST API) and **Angular 19** (frontend web application).

## Project Structure

- `src/` — Spring Boot backend (REST controllers, JPA domain entities, business services, validation, exception handling)
- `database/` — MySQL schema (`schema.sql`) and sample data (`sample-data.sql`)
- `frontend/` — Angular 19 standalone frontend (**BayTrack**) with Overview, Job Cards (Table & Bay Board + Printable Detail Drawer), Service Bookings, Customers, Vehicles, and Technicians views

## Running the Backend

**Option A: Quick local run with H2 (no MySQL setup needed)**
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=test
```

**Option B: With MySQL**
Set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` (defaults to `localhost:3306/vehicle_service_db`, user `root`, empty password):
```bash
mvn spring-boot:run
```

Backend runs on `http://localhost:8080`.

## Running the Frontend (Angular)

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`. API calls to `/api/**` are proxied to `http://localhost:8080` via `frontend/proxy.conf.json` (and `WebConfig.java` also enables CORS for `http://localhost:4200`).

## REST API Endpoints

- `/api/customers` — CRUD
- `/api/vehicles` — CRUD (unique registration number, linked to customer)
- `/api/technicians` — CRUD (`AVAILABLE`, `BUSY`, `ON_LEAVE`)
- `/api/service-bookings` (alias `/api/bookings`) — CRUD + `PATCH /{id}/status`
- `/api/job-cards` — Create, Read, Update + `PATCH /{id}/status` (non-deletable audit record; 1-to-1 per booking; automatically manages booking status and technician availability)
