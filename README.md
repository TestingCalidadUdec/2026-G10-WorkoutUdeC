# 🏋️‍♂️ Workout Tracker - Full Stack Application

A full-stack workout tracking application that helps users manage their fitness journey with detailed workout logging, exercise management, and progress tracking. 

## 🌟 Overview

This application consists of FastAPI backend with a React TypeScript frontend, providing a complete solution for personal fitness tracking and gym management.

### ✨ Key Features

**👤 For Users:**
- 🔐 Secure authentication and profile management
- 🏃‍♂️ Interactive workout session tracking
- 📊 Detailed exercise logging with sets, reps, weights, and duration
- 📈 Workout history
- 📝 Workout and exercise notes
- 📋 Pre-built workout templates
- 📱 Responsive design for mobile and desktop

**👨‍💼 For Administrators:**
- 👥 Complete user management system
- 💪 Exercise database administration
- 📋 Workout template creation and management
- 🛡️ Role-based access control

## 🏗️ Architecture

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Backend** | FastAPI + SQLAlchemy | REST API with ORM database access |
| **Frontend** | React 19 + TypeScript | Modern SPA with type safety |
| **Database** | PostgreSQL | Reliable relational data storage |
| **Styling** | Tailwind CSS 4.x | Utility-first responsive design |
| **Authentication** | JWT Tokens | Secure stateless authentication |
| **Build Tools** | Vite + ESLint | Fast development and quality assurance |


## 🚀 Quick Start with Docker 

The easiest way to run the entire stack is using Docker Compose.

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & [Docker Compose](https://docs.docker.com/compose/) installed and running.

### 1. Launch the Application

You can use the helper script:
```bash
./run.sh
```

Or execute Docker Compose directly:
```bash
docker compose up --build -d
```

### 2. Access the Services

Once the containers complete their healthchecks, you can access:

| Service | URL | Description |
|---|---|---|
| 🌐 **Frontend (Web App)** | [http://localhost:8080](http://localhost:8080) (or [http://localhost:3000](http://localhost:3000)) | React SPA interface |
| 🔌 **Backend API (Swagger Docs)** | [http://localhost:8000/docs](http://localhost:8000/docs) | Interactive API documentation |
| 🔌 **Backend API (ReDoc)** | [http://localhost:8000/redoc](http://localhost:8000/redoc) | Alternative API documentation |
| 🗄️ **Database (PostgreSQL)** | `localhost:5432` | Database engine (`workouts_db`) |

### 3. Default Administrator Credentials

An administrator account is automatically created on startup:
- **Email:** `admin@example.com`
- **Password:** `admin123`

> [!TIP]
> Make sure to change the default admin password after your first login!

### 4. Stop the Application

```bash
./stop.sh
# or: docker compose down
```

---

