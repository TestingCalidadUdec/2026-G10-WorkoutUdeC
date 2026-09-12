#!/bin/bash
# ==============================================================================
# Script de inicio rápido para Workout Tracker (WorkoutUdeC)
# ==============================================================================
set -e

echo "=========================================================="
echo "🏋️‍♂️ Iniciando entorno de contenedores Workout Tracker..."
echo "=========================================================="

# 1. Verificar existencia del archivo .env
if [ ! -f .env ]; then
    echo "ℹ️ Creando archivo .env a partir de .env.example..."
    cp .env.example .env
fi

# 2. Construir y levantar los contenedores en segundo plano
echo "📦 Construyendo y levantando servicios (db, backend, frontend)..."
docker compose up --build -d

echo ""
echo "⏳ Esperando a que los servicios completen sus healthchecks..."
echo ""

# 3. Mostrar el estado de los contenedores
docker compose ps

echo ""
echo "=========================================================="
echo "🚀 ¡Aplicación desplegada exitosamente!"
echo "=========================================================="
echo "🌐 Frontend (React + Nginx):     http://localhost:8080"
echo "🔌 Backend API (FastAPI Docs):   http://localhost:8000/docs"
echo "🗄️ Base de Datos (PostgreSQL):    localhost:5432"
echo "----------------------------------------------------------"
echo "👤 Credenciales Administrador:"
echo "   Email:    admin@example.com"
echo "   Password: admin123"
echo "=========================================================="
echo "Para ver logs en tiempo real: docker compose logs -f"
echo "Para detener la aplicación:   ./stop.sh"
echo "=========================================================="
