#version ligera de python usada para el correr el backend
FROM python:3.11-slim

#directorio del donde se correrá y ejecutara el proyecto
WORKDIR /app

#instala y actualiza los paquetes necesarios, ademas de preparar la base de datos
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*
    #termina borrando paquetes temporales del update

#copia el archivo de requerimientos para instalar las dependencias del proyecto
COPY requirements.txt .

#instala pip y las dependencias del proyecto
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

#copia todos los archivos del proyecto al contenedor
COPY . .

#puerto en el que se expondrá la aplicación
EXPOSE 8000

#comando para correr la aplicación usando uvicorn, especificando el host y el puerto
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
