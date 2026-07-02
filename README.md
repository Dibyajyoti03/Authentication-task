# Scalable TaskSpace Dashboard & API

A production-ready full-stack application built for the **Backend Developer (Intern) Project Assignment**. This project consists of a secure, versioned REST API with role-based access control (RBAC), and a premium, animated glassmorphic React dashboard for manual testing and validation.

---

## 🚀 Tech Stack

### Backend (Primary Focus)
- **Runtime & Language**: Node.js (v22+) & TypeScript
- **Web Framework**: Express.js
- **ORM**: Prisma (configured with SQLite for zero-dependency portability)
- **Authentication**: JSON Web Tokens (JWT) & `bcryptjs` password hashing
- **Input Validation**: Zod (schema-based request validations)
- **Security**: CORS & Helmet (secure HTTP headers)
- **Logging**: Morgan (HTTP request logger)
- **API Documentation**: Swagger UI (OpenAPI 3.0 configuration)

### Frontend (Supportive UI)
- **Framework**: React.js (via Vite)
- **State Management**: React Context API (`AuthContext`)
- **Styling**: Vanilla CSS (custom-curated HSL dark palette, metallic gradients, glassmorphism, and smooth CSS keyframe micro-animations)
- **Icons**: Optimized inline SVGs (zero external package dependency)

## 🖼️ Application Screenshots

### 🔑 Authentication Interface (Sign In / Register)
![Login Screen](./screenshots/login.png)

### 📊 Task Board & Admin Statistics Panel
![Dashboard Screen](./screenshots/dashboard.png)

---

## 🛠️ Local Setup & Running Guide

### Prerequisites
- Node.js installed (v18+)
- npm installed (v9+)

---

### Step 1: Backend Setup
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the database migration to create the SQLite file:
   ```bash
   npm run db:migrate
   ```
4. Seed the database with test accounts (User & Admin):
   ```bash
   npm run db:seed
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The backend will run on **http://localhost:5000**.*

---

### Step 2: Frontend Setup
1. Open a second terminal and navigate to the `frontend/` directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on **http://localhost:5173**.*

---

## 🔑 Test Credentials (Database Seeded)

Use the following pre-configured credentials to test role-based access control (RBAC) in the UI:

| Role | Email | Password | Allowed Capabilities |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@example.com` | `admin123` | Can create/read/update/delete tasks + view **Admin Dashboard** (statistics, uptime, process environment) |
| **Standard User** | `user@example.com` | `user123` | Can create/read/update/delete personal tasks. Access to Admin Dashboard is blocked (returns `403 Forbidden` from API) |

---

## 📚 API Endpoints Summary (`/api/v1`)

### 🔓 Public Endpoints
- `POST /api/v1/auth/register` - Create a new user (request body: `name`, `email`, `password`, `role`).
- `POST /api/v1/auth/login` - Authenticate credentials and return JWT token + user metadata.
- `GET /api/v1/health` - Check backend server health status.
- `GET /api-docs` - Live interactive Swagger Documentation UI.

### 🔒 Protected Endpoints (Requires `Authorization: Bearer <JWT>`)
- `GET /api/v1/auth/me` - Fetch details of the logged-in user.
- `POST /api/v1/tasks` - Create a new task (request body: `title`, `description`, `status`, `priority`).
- `GET /api/v1/tasks` - Retrieve tasks owned by the logged-in user (supports query filters `search`, `status`, `priority`, `sortBy`, `sortOrder`).
- `GET /api/v1/tasks/:id` - Fetch details of a specific task.
- `PUT /api/v1/tasks/:id` - Update a task title, description, status, or priority.
- `DELETE /api/v1/tasks/:id` - Delete a task.

### 🛡️ Admin-Only Endpoints (Requires Admin JWT)
- `GET /api/v1/admin/stats` - Fetch database telemetry (total users, total tasks, task status aggregates) and process uptime.

---

## 📈 Scalability & Production Readiness Note

To transition this single-server, file-based database architecture into an enterprise-grade system serving millions of requests:

### 1. Database Scaling (SQL Transition)
- **Switch to PostgreSQL**: Prisma allows moving from SQLite to PostgreSQL by simply updating the `provider` in `prisma/schema.prisma` and configuring a PostgreSQL container link in `.env`.
- **Database Connection Pooling**: Implement `pgBouncer` to manage client connection limits and overhead.
- **Read/Write Splitting**: Route writes to a Primary database instance and scale reads across multiple Read Replicas.
- **Indexes**: Create indexes on columns used in search and filtering (e.g. `userId`, `status`, `priority`, and a GIN index on text fields for search).

### 2. Caching Layer (Redis Integration)
- **Session Caching**: Offload user sessions/JWT blocklists to Redis for fast, memory-level checks.
- **Query Caching**: Cache task lists or statistics dashboards in Redis (e.g. `user:<id>:tasks`). Set cache eviction using TTLs (Time-to-Live) and invalidate the cache when user performs CRUD operations.

### 3. Load Balancing & Horizontal Scaling
- **Stateless Server Architecture**: Ensure Express processes remain fully stateless (e.g. avoiding local storage of uploaded files, using AWS S3 instead).
- **Reverse Proxy**: Deploy Nginx or HAProxy as a load balancer to distribute HTTP requests across a cluster of Express instances.
- **Containerization (Docker)**: Package the backend and frontend into independent Docker images and orchestrate containers using Kubernetes or Docker Swarm for autoscaling.

### 4. Microservices Decomposition
- **Service Isolation**: Extract the backend into two microservices:
  - **Auth Service**: Manages accounts, JWT signing, password resets.
  - **Task Service**: Manages task/note CRUD.
- **API Gateway**: Set up an API Gateway (e.g. Kong, AWS API Gateway) to manage rate-limiting, routing, and centralized authentication.
- **Asynchronous Communication**: Integrate message brokers like RabbitMQ or Apache Kafka to communicate events asynchronously between services (e.g., when a user deletes their account, send an event to the Task Service to clean up their tasks).
