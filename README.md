# Sriyani Clothing Shop

Online clothing store for Sriyani Clothing Shop — Spring Boot REST backend with a
plain HTML/CSS/JS storefront and admin dashboard.

## Stack

- Backend: Java 21, Spring Boot 3.3.5 (Web, Data JPA, Security, Validation)
- Database: SQLite (file based, no server to install)
- Docs: springdoc-openapi / Swagger UI
- Frontend: static HTML, CSS and vanilla JS served by the backend

## Layout

```
backend/    Spring Boot application (entities, repositories, services, controllers)
frontend/   Storefront, cart, login and admin pages
```

## Running locally

1. Build: `cd backend && mvn -q package`
2. Run: `mvn spring-boot:run` (listens on http://localhost:8080)
3. The SQLite file `sriyani_clothing_shop.db` is created next to the backend on first
   start and the demo catalogue is seeded automatically.

Swagger UI: http://localhost:8080/swagger-ui.html

## Notes

- The frontend is served straight from `frontend/` by the backend, so requests are
  same-origin and session cookies work without extra CORS handling.
- `app.cors.allowed-origins` in `application.properties` covers the case where the
  frontend is served separately (e.g. Live Server on 5500).
