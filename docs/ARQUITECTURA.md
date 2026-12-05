# Arquitectura del sistema

## 1. Introducción

Este documento describe la arquitectura técnica de Plantilla DevOps — ITLA 2026-C-3, una aplicación web de gestión de tareas desarrollada con Node.js, Express y SQLite.

La solución separa las responsabilidades de interfaz, servidor, API, persistencia y automatización DevOps.

## 2. Vista general

La aplicación se compone de cinco áreas:

1. Interfaz web estática.
2. Servidor Node.js con Express.
3. API REST.
4. Base de datos SQLite.
5. Infraestructura de automatización y despliegue.

## 3. Diagrama de arquitectura

```mermaid
flowchart TB
    U["Usuario"]
    UI["Interfaz web<br/>HTML, CSS y JavaScript"]
    SERVER["Servidor Node.js 24"]
    API["API REST<br/>Express 4"]
    DB["SQLite<br/>better-sqlite3"]
    HEALTH["Health Check<br/>/health"]
    METRICS["Métricas<br/>/metrics"]

    U --> UI
    UI --> SERVER
    SERVER --> API
    API --> DB
    API --> HEALTH
    API --> METRICS
```

La interfaz y el servidor se sirven desde la misma aplicación Express cuando se ejecuta localmente o dentro de Docker.

La publicación en GitHub Pages utiliza únicamente los archivos estáticos del directorio `public/`. No incluye el proceso Node.js ni la base de datos.

## 4. Estructura de componentes

### 4.1 src/server.js

Es el punto de entrada del servidor.

Responsabilidades:

- Importar la función `createApp`.
- Crear la instancia de Express.
- Obtener el puerto desde `PORT`.
- Iniciar el servidor HTTP.

Puerto predeterminado: `3000`.

### 4.2 src/app.js

Contiene la configuración principal de Express y los endpoints de la API.

Responsabilidades:

- Configurar el middleware JSON.
- Servir archivos estáticos desde `public/`.
- Registrar solicitudes y respuestas HTTP.
- Exponer el estado de salud.
- Exponer métricas.
- Gestionar las operaciones CRUD de tareas.

La aplicación exporta `createApp`, permitiendo crear instancias independientes durante las pruebas.

### 4.3 src/database.js

Gestiona la inicialización de SQLite.

Responsabilidades:

- Crear el directorio de la base de datos cuando sea necesario.
- Abrir la conexión mediante `better-sqlite3`.
- Configurar el modo WAL.
- Habilitar claves foráneas.
- Crear la tabla `tareas` si no existe.

La ruta se obtiene de `DB_PATH` o utiliza por defecto `database/tareas.db`.

### 4.4 public/index.html

Contiene la interfaz de usuario.

Funcionalidades:

- Mostrar la lista de tareas.
- Crear tareas.
- Consultar tareas existentes.
- Cambiar el estado de una tarea.
- Informar al usuario sobre la disponibilidad del backend.

La interfaz detecta cuando se ejecuta desde GitHub Pages y muestra un mensaje de demostración, ya que Pages no ejecuta la API.

### 4.5 tests/app.test.js

Contiene las pruebas automatizadas de la API.

Utiliza:

- Jest para ejecutar las pruebas.
- Supertest para realizar solicitudes HTTP.
- SQLite en memoria para aislar los datos de cada prueba.

## 5. Modelo de datos

La aplicación utiliza una tabla denominada `tareas`.

| Campo | Tipo | Restricción |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| titulo | TEXT | NOT NULL |
| completada | INTEGER | NOT NULL, DEFAULT 0 |
| creada_en | TEXT | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

### Relaciones

Actualmente no existen relaciones entre tablas ni entidades adicionales.

Cada tarea se identifica mediante un identificador numérico único.

## 6. Flujo de una solicitud

```mermaid
sequenceDiagram
    actor Usuario
    participant UI as Interfaz web
    participant API as Express API
    participant DB as SQLite

    Usuario->>UI: Solicita consultar tareas
    UI->>API: GET /api/tareas
    API->>DB: SELECT tareas
    DB-->>API: Registros encontrados
    API-->>UI: Respuesta JSON
    UI-->>Usuario: Lista de tareas
```

### Flujo de creación

```mermaid
sequenceDiagram
    actor Usuario
    participant UI as Interfaz web
    participant API as Express API
    participant DB as SQLite

    Usuario->>UI: Introduce el título
    UI->>API: POST /api/tareas
    API->>API: Validar título
    API->>DB: INSERT INTO tareas
    DB-->>API: Identificador creado
    API-->>UI: HTTP 201 y tarea
    UI-->>Usuario: Actualización de la lista
```

## 7. Endpoints

| Método | Ruta | Función |
|---|---|---|
| GET | `/health` | Estado del servicio y conexión SQLite |
| GET | `/metrics` | Métricas básicas |
| GET | `/api/tareas` | Listar tareas |
| POST | `/api/tareas` | Crear tarea |
| PATCH | `/api/tareas/:id` | Alternar estado |
| DELETE | `/api/tareas/:id` | Eliminar tarea |

## 8. Persistencia y almacenamiento

SQLite almacena la información en un archivo local.

Ruta predeterminada:

```text
database/tareas.db
```

En entornos Docker:

```text
/app/database/tareas.db
```

El directorio `/app/database` se declara como volumen para permitir persistencia independiente del ciclo de vida del contenedor.

## 9. Arquitectura Docker

La imagen se construye mediante dos etapas:

```mermaid
flowchart TB
    A["Dockerfile"]
    B["Builder<br/>node:24-bookworm-slim"]
    C["Instalar dependencias de producción<br/>y compilar módulos nativos"]
    D["Production<br/>node:24-bookworm-slim"]
    E["Copiar node_modules<br/>src y public"]
    F["Usuario node"]
    G["Puerto 3000"]
    H["Volumen SQLite"]

    A --> B --> C --> D --> E --> F
    F --> G
    F --> H
```

### Etapa builder

- Utiliza Node.js 24.
- Instala Python 3, Make y G++.
- Instala las dependencias de producción.
- Permite compilar los módulos nativos necesarios.

### Etapa production

- Utiliza una imagen base ligera.
- Copia las dependencias y los archivos necesarios.
- Configura las variables de entorno.
- Prepara el volumen de SQLite.
- Ejecuta la aplicación con el usuario `node`.
- Incorpora un HEALTHCHECK que consulta `/health`.

## 10. Consideraciones arquitectónicas

- La API y la interfaz local se sirven desde el mismo proceso Express.
- La base de datos es SQLite y no requiere un servidor de base de datos independiente.
- La persistencia depende de conservar el archivo de base de datos o el volumen Docker.
- Las métricas son locales al proceso y no se almacenan de manera persistente.
- La interfaz pública de GitHub Pages es una demostración estática.
- No se implementa autenticación de usuarios ni autorización por roles.

## 11. Documentación relacionada

- [README principal](../README.md).
- [Documentación CI/CD](CI-CD.md).
- [Código fuente](https://github.com/rosisarturo3-star/plantilla-devops-itla).

