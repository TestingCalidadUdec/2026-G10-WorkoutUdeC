FROM python:3.11-slim

#configuracion logs
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 

#directorio del donde se correrá y ejecutara el proyecto
WORKDIR /app

#crear usuario no-root por motivos de seguridad, para que no se ejecute la aplicación como root
RUN adduser --disabled-password --gecos "" appuser

#copia el archivo de requerimientos para instalar las dependencias del proyecto
COPY requirements.txt .

#instala pip y las dependencias del proyecto
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

    

#copia todos los archivos del proyecto al contenedor
COPY . .

# Permisos y creación de usuario no-root por seguridad
RUN chmod +x /app/entrypoint.sh && \
    chown -R appuser:appuser /app

USER appuser

#puerto en el que se expondrá la aplicación
EXPOSE 8000

# Healthcheck para verificar que la API responda(no depende de curl para que sea mas liviano)
HEALTHCHECK --interval=10s --timeout=5s --retries=5 \
CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/docs')" || exit 1

#comandos para la ejecución de la web
ENTRYPOINT ["/app/entrypoint.sh"]