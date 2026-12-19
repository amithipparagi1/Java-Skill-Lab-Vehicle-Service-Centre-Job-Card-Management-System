# Vehicle Service Centre Job Card Backend

Spring Boot REST API for the vehicle service centre workflow.

## Entities

- Customer
- Vehicle
- Service booking
- Technician
- Job card

## Requirements

- Java 17 or newer
- Maven
- MySQL 8+ for production

## Run

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/vehicle_service_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your-password"
& "$env:TEMP\maven\apache-maven-3.9.11\bin\mvn.cmd" spring-boot:run
```

The API starts at `http://localhost:8080/api`.

## REST endpoints

| Resource | Collection | Item |
|---|---|---|
| Customers | `GET/POST /api/customers` | `GET/PUT/DELETE /api/customers/{id}` |
| Vehicles | `GET/POST /api/vehicles` | `GET/PUT/DELETE /api/vehicles/{id}` |
| Service bookings | `GET/POST /api/service-bookings` | `GET/PUT/DELETE /api/service-bookings/{id}` |
| Technicians | `GET/POST /api/technicians` | `GET/PUT/DELETE /api/technicians/{id}` |
| Job cards | `GET/POST /api/job-cards` | `GET/PUT/DELETE /api/job-cards/{id}` |

Use `PATCH /api/service-bookings/{id}/status` or `PATCH /api/job-cards/{id}/status`
with JSON `{ "status": "IN_PROGRESS" }`.

## Business rules

- Registration numbers must be unique.
- Booking and technician codes must be unique.
- Booking status transitions are controlled; terminal states cannot change.
- A booking becomes in progress when its job card is created.
- Job cards cannot be deleted.
- Labour estimates must be greater than zero.

## Database scripts

See `database/schema.sql` and `database/sample-data.sql`.
