# KickVault E-commerce Platform

A full-stack e-commerce web application (SmartShop) with a **React + Vite** frontend and a **Spring Boot** REST API backend.

## Features

- User registration, login (JWT) and Google OAuth2 sign-in
- Forgot password flow
- Product browsing, search, category filters and sorting
- Product detail pages
- Shopping cart with quantity updates and stock checks
- Checkout with card detail validation (no real payment is taken)
- My Orders page, with cancelling while an order is still pending
- Admin panel: live dashboard stats, products (with hide/restore), orders,
  customers (block/unblock) and sales report
- Order status flow: PENDING → CONFIRMED → SHIPPED → DELIVERED, or CANCELLED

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

| Endpoint | Access | Description |
|----------|--------|-------------|
| `POST /api/auth/register`, `POST /api/auth/login` | Public | Create an account, sign in (returns a JWT). Admins confirm an emailed code with `POST /api/auth/verify-admin-otp` |
| `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` | Public | Password reset with an emailed OTP |
| `GET /api/products`, `/api/products/{id}`, `/api/products/search?name=`, `/api/products/category/{c}` | Public | Active products only |
| `POST`, `PUT`, `DELETE /api/products/{id}` | Admin | Create, update, hide a product |
| `GET /api/cart/{userId}`, `POST /api/cart/add`, `PUT /api/cart/update/{itemId}`, `DELETE /api/cart/remove/{itemId}` | Owner | Cart |
| `POST /api/orders/place`, `GET /api/orders/user/{userId}`, `PUT /api/orders/{id}/cancel` | Owner | Place, list and cancel orders |
| `GET /api/orders/all`, `PUT /api/orders/status/{id}` | Admin | All orders, change status (forward only) |
| `GET`, `PUT /api/users/{id}`, `PUT /api/users/{id}/password` | Owner | Profile and password |
| `GET /api/users/all`, `PUT /api/users/{id}/block` | Admin | Customers, block or unblock |
| `GET /api/admin/stats` | Admin | Dashboard numbers |
| `GET /api/admin/products`, `PUT /api/admin/products/{id}/restore` | Admin | Hidden products and restore |

"Owner" means the signed-in user for that id, or an admin. Errors are returned as JSON with a `message` field.
