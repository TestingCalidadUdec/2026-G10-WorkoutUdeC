FROM python:3.11-slim

#directorio del donde se correrá y ejecutara el proyecto
WORKDIR /app

# para instalar y actualizar los paquetes necesarios y e preparar la base de datos
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

#copia el archivo de requerimientos para instalar las dependencias del proyecto
COPY requirements.txt .

#instala pip y las dependencias del proyecto
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

#copia todos los archivos del proyecto al contenedor
COPY . .

# Permisos y creación de usuario no-root por seguridad
RUN chmod +x /app/entrypoint.sh && \
    adduser --disabled-password --gecos "" appuser && \
    chown -R appuser:appuser /app

USER appuser

#puerto en el que se expondrá la aplicación
EXPOSE 8000

# Healthcheck para verificar que la API responda
HEALTHCHECK --interval=10s --timeout=5s --retries=5 \
CMD curl -f http://localhost:8000/docs || exit 1