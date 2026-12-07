# KickVault E-commerce Platform

A full-stack e-commerce web application (SmartShop) with a **React + Vite** frontend and a **Spring Boot** REST API backend.

## Features

- User registration, login (JWT) and Google OAuth2 sign-in
- Forgot password flow
- Product browsing, search and category filters
- Product detail pages
- Shopping cart and order placement
- My Orders page for customers
- Admin panel: dashboard, products, orders, customers and sales report

## Tech Stack

| Layer    | Technologies |
|----------|--------------|
| Frontend | React 19, Vite, React Router, Axios |
| Backend  | Java 17, Spring Boot, Spring Security, JWT, OAuth2, Spring Data JPA |
| Database | MySQL |

## Project Structure

```
backend/    Spring Boot REST API (controllers, services, repositories, models, security config)
frontend/   React + Vite single-page app (pages, services, styles)
```

## Getting Started

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8

### Backend
1. Create a MySQL database named `smartshop_db`.
2. Update the database credentials, JWT secret and Google OAuth2 client details in `backend/src/main/resources/application.properties`.
3. Run:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   The API runs on `http://localhost:8080/api`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
The app runs on `http://localhost:5173`.

### Configuration
Backend settings (database, JWT secret, Google OAuth, frontend URL) can be set with environment variables. See `backend/.env.example`. The frontend reads the backend address from `VITE_API_URL` (see `frontend/.env.example`).

### Running tests
```bash
cd backend
./mvnw test -Dtest='!BackendApplicationTests'
```
These unit tests use Mockito and do not need a database. GitHub Actions runs them, plus the frontend lint and build, on every push and pull request (`.github/workflows/ci.yml`).

## API Overview

| Endpoint | Description |
|----------|-------------|
| `/api/auth/login`, `/api/auth/register` | Authentication |
| `/api/products`, `/api/products/search?name=`, `/api/products/category/{c}` | Products |
| `/api/cart`, `/api/cart/add`, `/api/cart/remove/{id}` | Cart |
| `/api/orders` | Orders |
| `/api/users` | User management |
