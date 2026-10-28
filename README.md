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



## Ejecución de test 
----------

# Opción 1:
Ejecución desde app de Postman:

Se ingresa a la app de Postman y se selecciona las colecciones, luego se importa el archivo que contiene nuestras pruebas "Api Test Collection.postman_collection.json". Una vez hecho esto, se hace click derecho y se selecciona la opción de "Run Collection".

# Opción 2:
INSTRUCCIONES Y COMANDOS DE EJECUCIÓN - PRUEBAS DE API (NEWMAN)
Colección: "Api Test Collection.postman_collection.json"
Nota: Ejecutar estos comandos desde la misma carpeta donde se encuentra el archivo JSON.
================================================================================

1. LEVANTAR EL BACKEND (DOCKER COMPOSE)
---------------------------------------
docker compose up -d


1.2. EJECUTAR LA SUITE COMPLETA (202 PETICIONES)
----------------------------------------------
newman run "Api Test Collection.postman_collection.json"

1.3. EJECUTAR SOLO EL MÓDULO AUTH, USUARIOS, EJERCICIOS (ENDPOINTS 1 AL 19)
newman run "Api Test Collection.postman_collection.json" --folder "Módulo Auth, Usuarios, Ejercicios (Endpoints 1-10))"

1.4. EJECUTAR SOLO EL MÓDULO ADMIN (ENDPOINTS 11 AL 20)
------------------------------------------------------
newman run "Api Test Collection.postman_collection.json" --folder "Módulo Admin (Endpoints 11 al 20)"


1.5. EJECUTAR SOLO EL MÓDULO WORKOUTS PARTE 1 (ENDPOINTS 21 AL 30)
----------------------------------------------------------------
newman run "Api Test Collection.postman_collection.json" --folder "Módulo Workouts - Parte 1 (Endpoints 21 al 30)"


1.6. EJECUTAR SOLO EL MÓDULO WORKOUTS PARTE 2 (ENDPOINTS 31 AL 39)
----------------------------------------------------------------
newman run "Api Test Collection.postman_collection.json" --folder "Módulo Workouts - Parte 2 (Endpoints 31 al 39)"


2. EJECUTAR CON DOCKER (SIN INSTALAR NODE NI NEWMAN)
----------------------------------------------------
docker run --rm -t --net="host" -v "$PWD":/etc/newman postman/newman run "Api Test Collection.postman_collection.json"


3. DETENER EL BACKEND AL FINALIZAR
----------------------------------
docker compose down


