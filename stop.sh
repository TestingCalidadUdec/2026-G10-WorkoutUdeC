#!/bin/bash
# ==============================================================================
# Script para detener los contenedores de Workout Tracker
# ==============================================================================
set -e

echo "🛑 Deteniendo contenedores de Workout Tracker..."
docker compose down

echo "✅ Contenedores detenidos correctamente."
