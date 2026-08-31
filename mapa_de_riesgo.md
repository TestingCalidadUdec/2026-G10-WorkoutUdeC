# Mapa de riesgo del proyecto

**Grupo:** G10
**Integrantes: Antonela Pincheira, Benjamin Poblete, Maximo Beltran, Francisco Arentsen**
**Fecha: 30 de Agosto**

Este archivo se completa en el taller de arqueología del proyecto (clase 3) y se
retoma en la clase 15 y en la clase 17, cuando se arme el plan de pruebas. Se
entrega completándolo en el repositorio del grupo, con un commit.

## Ronda 1: hallazgos en el código

Escala de la tercera columna: **directo** (apareció en la primera búsqueda),
**con vueltas** (hubo que abrir varios archivos antes), **no lo encontramos**.

| # | Pregunta | Archivo y línea | ¿Cuánto costó? | Lo que llama la atención |
|---|---|---|---|---|
| 1 | ¿Dónde se verifica la contraseña al iniciar sesión? | workouts_udec_backend/app/core/security.py, línea 24 | Directo | Todo parece estar bien. |
| 2 | ¿Cuánto dura un token de sesión antes de expirar? | workouts_udec_backend/app/core/config.py, línea 6 | Directo | Un token dura 8 días antes que la sesión expire, es un tiempo de expiración muy largo. |
| 3 | ¿Dónde guarda el navegador el token, y qué hace la aplicación ante un `401`? | workouts_udec_frontend/src/services/api.ts, lineas 21-30 | Con vueltas | La aplicación no hace nada porque nunca se retorna error con número 401. |
| 4 | ¿Qué código HTTP devuelve la API si el token es inválido? ¿Y si es válido pero el usuario ya no existe? | workouts_udec_backend/app/api/dependencies.py, líneas 23-35 | Con vueltas | Si el token es invalido retorna HTTP 403 Could not validate credentials y si el usuario no existe retorna HTTP 404 Not Found. Notar que nunca se retorna el codigo HTTP con 401. |
| 5 | ¿Dónde se decide si alguien es administrador? | workouts_udec_backend/app/models/user.py, línea 14 | Directa | Todo parece estar bien. |
| 6 | ¿Qué endpoints se pueden llamar sin estar autenticado? | | | No lo encontramos |
| 7 | ¿Qué impide que dos personas modifiquen el mismo entrenamiento a la vez? | | | No lo encontramos. |

"No lo encontramos" es un hallazgo válido: puede significar que no existe, y
también que el sistema es difícil de analizar.

## Ronda 2: riesgo por módulo

Impacto y probabilidad van de 1 a 5. El riesgo es el producto de ambos, y sirve
para ordenar los módulos, no para medir cuánto probar.

| Módulo | Impacto (1-5) | Probabilidad (1-5) | Riesgo | ¿Por qué? |
|---|---|---|---|---|
| Autenticación y tokens | 5 | 3 | 15 | Deberían darle menos tiempo a los tokens |
| Registro de entrenamientos | 3 | 2 | 6 | SI no se registra un entrenamiento correctamente no se puede iniciar otro y tampoco puede verlo en su historial |
| Base de datos de ejercicios | 4 | 2 | 8 | Si no se puede acceder a los ejercicios de la base no se puede generar workouts ni templates |
| Plantillas de entrenamiento | 2 | 2 | 4 | No es un problema mayor porque siempre es posible hacer un entrenamiento manualmente |
| Panel de administración | 3 | 3 | 9 | Desde el panel se gestiona la y la experiencia del usuario. Lograr esto, es imprescindible para atraer y mantener usuarios |
| Historial y estadísticas | 3 | 2 | 6 | Sin el historial el usuario pierde la trazabilidad de su plan de entrenamiento, que es el propósito de la app en sí. |
| Interfaz responsive | 3 | 4 | 12 | Es necesaria cierto nivel de velocidad para poder usar la app con normalidad. |

La columna del porqué es la única que se puede discutir: una justificación
nombra un usuario y una consecuencia.

## Ronda 3: si tuviéramos una sola tarde

Tres cosas, en orden de prioridad, con una frase de justificación cada una.

1. **Flujo principal workouts, pues es imprescindible para mantener y atraer usuarios.**
2. **Probar la interacción con la API de ejercicios, pues sin acceso no es posible crear workout.**
3. **Gestión de los tokens, pues de esto depende el acceso a las funcionalidades del sistema.**

