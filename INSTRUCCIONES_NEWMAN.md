# INSTRUCCIONES Y COMANDOS DE EJECUCIÓN - PRUEBAS DE API (NEWMAN)
Colección: Tarea2_Testing_Workout_Completa.postman_collection.json

Nota: Ejecutar estos comandos desde la misma carpeta donde se encuentra el archivo JSON.

## 1. LEVANTAR EL BACKEND (DOCKER COMPOSE)
---------------------------------------
docker compose up -d


## 1.2. EJECUTAR LA SUITE COMPLETA (202 PETICIONES)
----------------------------------------------
newman run "Api Test Collection.postman_collection.json"

## 1.3. EJECUTAR SOLO EL MÓDULO AUTH, USUARIOS, EJERCICIOS (ENDPOINTS 1 AL 19)
newman run "Api Test Collection.postman_collection.json" --folder "Módulo Auth, Usuarios, Ejercicios (Endpoints 1-10))"

## 1.4. EJECUTAR SOLO EL MÓDULO ADMIN (ENDPOINTS 11 AL 20)
------------------------------------------------------
newman run "Api Test Collection.postman_collection.json" --folder "Módulo Admin (Endpoints 11 al 20)"


## 1.5. EJECUTAR SOLO EL MÓDULO WORKOUTS PARTE 1 (ENDPOINTS 21 AL 30)
----------------------------------------------------------------
newman run "Api Test Collection.postman_collection.json" --folder "Módulo Workouts - Parte 1 (Endpoints 21 al 30)"


## 1.6. EJECUTAR SOLO EL MÓDULO WORKOUTS PARTE 2 (ENDPOINTS 31 AL 39)
----------------------------------------------------------------
newman run "Api Test Collection.postman_collection.json" --folder "Módulo Workouts - Parte 2 (Endpoints 31 al 39)"


## 2. EJECUTAR CON DOCKER (SIN INSTALAR NODE NI NEWMAN)
----------------------------------------------------
docker run --rm -t --net="host" -v "$PWD":/etc/newman postman/newman run "Api Test Collection.postman_collection.json"


## 3. DETENER EL BACKEND AL FINALIZAR
----------------------------------
docker compose down
