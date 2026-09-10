#!/bin/sh
set -e

echo "Esperando y aplicando migraciones de base de datos..."
alembic upgrade head

echo "Creando usuario administrador automaticamente..."
python create_admin.py || true

echo "Iniciando servidor Uvicorn..."
exec uvicorn main:app --host 0.0.0.0 --port 8000