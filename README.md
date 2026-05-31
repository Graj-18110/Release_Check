# 🚀 ShipCheck - Modern Release Checklist Tool

ShipCheck is a premium, single-page developer dashboard built to streamline software release pipelines. It helps teams track tasks, manage release milestones, maintain release notes, and compute dynamic pipeline statuses based on completed checklists.

---

## 🛠️ Technology Stack

- **Frontend:** Single Page Application (SPA) built with **React**, **Vite**, and styled with **Premium Vanilla CSS** (Vercel/Linear dark theme aesthetic). Uses **Lucide-React** for vector icons.
- **Backend:** **Node.js** + **Express** API. Handles business logic, checklist validation, and state persistence.
- **Database:** **MySQL** database (locally orchestrated via Docker or cloud-hosted online).
- **Orchestration:** **Docker** and **Docker Compose** for instant local setup.
- **Testing:** Automated integration testing with **Jest** and **Supertest**.

---

## 📊 Database Schema

We use a single main table `releases` to persist the pipeline checklist state. To keep step management scalable and high-performance without complex join tables, checked checklist items are tracked inside a native MySQL `JSON` array of string step keys.

```sql
CREATE DATABASE IF NOT EXISTS release_checklist;
USE release_checklist;

CREATE TABLE IF NOT EXISTS releases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    date DATETIME NOT NULL,
    additional_info TEXT NULL,
    completed_steps JSON NOT NULL, -- JSON array of strings e.g. ["code_freeze", "unit_tests"]
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Checklist Steps Definition
The system manages a standardized list of **8 release steps**:
1. `code_freeze` - Code Freeze & Branch Cut
2. `unit_tests` - Unit & Integration Tests Run
3. `db_migration` - Database Schema Migration Applied
4. `smoke_tests` - Staging Deploy & QA Smoke Tests
5. `security_scan` - Security & Vulnerability Scan Completed
6. `release_notes` - Documentation & Release Notes Updated
7. `prod_deploy` - Production Server Deployment
8. `post_verification` - Post-Deployment Live Verification

### Status Formula (Dynamic Computation)
The release pipeline status is computed dynamically on the fly based on checklist progress:
- **Planned:** `0` steps completed.
- **Ongoing:** At least `1` step completed (between `1` and `7`).
- **Done:** All `8` steps completed.

---

## 📡 REST API Documentation

All backend API routes are mounted under `/api/releases`.

| Method | Endpoint | Description | Request Body |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/releases` | Retrieve all releases ordered by target date (descending) | None |
| **GET** | `/api/releases/:id` | Retrieve detailed metadata of a specific release pipeline | None |
| **POST** | `/api/releases` | Create a new release pipeline initialized as `planned` | [Create Payload](#1-create-release-payload) |
| **PUT** | `/api/releases/:id` | Update checklist steps and/or release note descriptions | [Update Payload](#2-update-release-payload) |
| **DELETE** | `/api/releases/:id` | Hard delete a release from the database | None |

### 🛠️ API Payload Samples

#### 1. Create Release Payload
`POST /api/releases`
- **Request Body:**
  ```json
  {
    "name": "v1.5.0 Stable Rollout",
    "date": "2026-06-15T12:00:00.000Z",
    "additional_info": "Includes core performance optimizations and dashboard migrations."
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "id": 1,
    "name": "v1.5.0 Stable Rollout",
    "date": "2026-06-15T12:00:00.000Z",
    "additional_info": "Includes core performance optimizations and dashboard migrations.",
    "completed_steps": [],
    "status": "planned"
  }
  ```

#### 2. Update Release Payload
`PUT /api/releases/:id`
- **Request Body (Toggle Steps):**
  ```json
  {
    "completed_steps": ["code_freeze", "unit_tests"]
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "id": 1,
    "name": "v1.5.0 Stable Rollout",
    "date": "2026-06-15T12:00:00.000Z",
    "additional_info": "Includes core performance optimizations and dashboard migrations.",
    "completed_steps": ["code_freeze", "unit_tests"],
    "status": "ongoing"
  }
  ```

---

## 🚀 Running Locally

You can run this project locally in two ways: using **Docker Compose** (recommended, zero database setup) or **manually**.

### Option A: Using Docker Compose (Recommended)

Make sure you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and active.

1. **Spin up MySQL and Backend API:**
   At the root of the project, run:
   ```bash
   docker-compose up --build
   ```
   This will spin up:
   - A MySQL database preconfigured with root password (`releasepass`) and initial schema (`init.sql`).
   - The Express API server running on port `5000`.

2. **Launch the SPA Frontend:**
   In a new terminal window, navigate to the `frontend/` directory, install packages, and boot up Vite:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open **[http://localhost:5173](http://localhost:5173)** in your browser to interact with the application.

---

### Option B: Manual Setup (No Docker)

Ensure you have a local **MySQL** server active on your machine.

1. **Initialize Database Schema:**
   Connect to your MySQL server and execute the scripts inside `init.sql` to spin up the database and table.

2. **Configure API Environment:**
   Navigate to the `backend/` folder:
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file based on `.env.example` and set your credentials:
   ```env
   PORT=5000
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=release_checklist
   ```

3. **Start Backend Server:**
   ```bash
   npm run dev
   ```
   The API will boot up on **`http://localhost:5000`**.

4. **Start Frontend Client:**
   Navigate to the `frontend/` folder, install packages, and boot up Vite:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```
   Open **[http://localhost:5173](http://localhost:5173)** to start shifting code!

---

## 🧪 Running Automated Tests

We have created automated integration test suites mapping API controllers, validation parameters, and status transitions using Jest.

To run backend tests:
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Execute the test command:
   ```bash
   npm run test
   ```
