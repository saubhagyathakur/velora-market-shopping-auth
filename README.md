# Velora Market — Shopping App & User Authentication System

Built with **React**, **Express**, **MongoDB**, **JWT**, and **bcrypt**.

## Features Implemented
- **User Registration** (`POST /api/auth/register`) with validation and duplicate email checks.
- **Password Hashing** using `bcryptjs` in the Mongoose `User` pre-save hook.
- **Login with Email & Password** (`POST /api/auth/login`) returning a signed JWT.
- **Protected Dashboard Route** (`GET /api/auth/dashboard` & React `<ProtectedRoute>`) guarded by JWT verification middleware (`protect`).
- **Logout Functionality** (`POST /api/auth/logout`) that revokes the active JWT server-side and clears client session state.
- **User Info on Dashboard** displaying name, email, role, member-since date, live JWT expiration countdown, and recent shopping orders.
- **Bonus — Token Expiration & Authorization**:
  - Configurable `JWT_EXPIRES_IN` (`1h` default) with explicit `TOKEN_EXPIRED` handling on the backend and automatic session expiration on the frontend.
  - Role-based authorization (`authorize('admin')`) protecting admin catalog endpoints (`POST /api/products`, `DELETE /api/products/:id`, `GET /api/orders`).

## Running Locally

### 1. Backend
```bash
cd backend
npm install
# Ensure MongoDB is running or update MONGODB_URI in backend/.env
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Run Backend Integration Tests
```bash
cd backend
npm test
```
