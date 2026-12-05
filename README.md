# Plantilla DevOps — ITLA 2026-C-3

Aplicación web de gestión de tareas desarrollada como proyecto académico para implementar y demostrar prácticas DevOps, integración continua (CI), entrega continua (CD), automatización de pruebas, contenerización y monitoreo básico.

## 1. Descripción del proyecto

El sistema permite gestionar tareas mediante una API REST desarrollada con Node.js y Express. Utiliza SQLite para la persistencia de información y dispone de una interfaz web estática.

El proyecto incorpora un pipeline automatizado con GitHub Actions que ejecuta controles de calidad, pruebas automatizadas y construcción de una imagen Docker. Después de superar estas verificaciones, publica el frontend estático en GitHub Pages.

## 2. Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| Node.js 24 | Entorno de ejecución |
| Express 4 | Servidor y API REST |
| SQLite | Persistencia de datos |
| better-sqlite3 | Conexión con SQLite |
| Jest | Pruebas automatizadas |
| Supertest | Pruebas HTTP |
| ESLint | Análisis estático |
| Docker | Contenerización |
| GitHub Actions | Automatización CI/CD |
| GitHub Pages | Publicación del frontend |

## 3. Arquitectura y estructura

```text
plantilla-devops-itla/
├── .github/
│   └── workflows/
│       └── ci.yml
├── database/
│   └── tareas.db
├── public/
│   └── index.html
├── src/
│   ├── app.js
│   ├── database.js
│   └── server.js
├── tests/
│   └── app.test.js
├── .dockerignore
├── .gitignore
├── Dockerfile
├── eslint.config.mjs
├── package.json
├── package-lock.json
└── README.md
```

La base de datos se genera localmente durante la ejecución. Los archivos de base de datos, sus archivos auxiliares, las dependencias instaladas y los reportes de cobertura están excluidos del repositorio mediante `.gitignore`.

## 4. Requisitos

Para ejecutar el proyecto localmente se necesita:

- Node.js 24 o superior.
- npm.
- Git.

Para construir y ejecutar el contenedor también se necesita Docker Desktop o Docker Engine.

## 5. Instalación y ejecución local

Clonar el repositorio:

```bash
git clone https://github.com/TU_USUARIO/TU_REPOSITORIO.git
cd TU_REPOSITORIO
```

Instalar las dependencias utilizando el archivo de bloqueo:

```bash
npm ci
```

Ejecutar el análisis estático:

```bash
npm run lint
```

Ejecutar las pruebas:

```bash
npm test
```

Iniciar el servidor:

```bash
npm start
```

La aplicación estará disponible en:

http://localhost:3000

## 6. API REST

La aplicación proporciona los siguientes endpoints:

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/health` | Comprueba el estado del servicio |
| GET | `/metrics` | Consulta métricas de la aplicación |
| GET | `/api/tareas` | Obtiene las tareas |
| POST | `/api/tareas` | Crea una tarea |
| PATCH | `/api/tareas/:id` | Alterna el estado de una tarea |
| DELETE | `/api/tareas/:id` | Elimina una tarea |

Las operaciones de creación y actualización incluyen validaciones. La API devuelve respuestas HTTP apropiadas para operaciones incorrectas o recursos inexistentes.

## 7. Base de datos y persistencia

El sistema utiliza SQLite mediante `better-sqlite3`.

La base de datos se almacena en:

```text
database/tareas.db
```

Esto permite conservar las tareas entre reinicios del servidor, en lugar de depender exclusivamente de información almacenada en memoria.

Los archivos de base de datos no se suben a GitHub. Cada entorno genera y mantiene su propia base de datos.

## 8. Docker

El proyecto incluye un `Dockerfile` para construir una imagen de producción basada en Node.js 24.

Construir la imagen:

```bash
docker build -t plantilla-devops-itla:latest .
```

Ejecutar el contenedor con persistencia de datos:

```bash
docker volume create tareas_data

docker run -d \
  --name tareas-devops \
  -p 3000:3000 \
  -v tareas_data:/app/database \
  plantilla-devops-itla:latest
```

Consultar el estado:

```bash
docker ps
```

Consultar los logs:

```bash
docker logs tareas-devops
```

Detener el contenedor:

```bash
docker stop tareas-devops
```

Eliminar el contenedor:

```bash
docker rm tareas-devops
```

El volumen `tareas_data` permite conservar la base de datos aunque se elimine y vuelva a crear el contenedor.

## 9. Integración y entrega continua (CI/CD)

El pipeline está definido en:

```text
.github/workflows/ci.yml
```

Se ejecuta automáticamente cuando se realiza un `push` a `main` o se abre un `pull request` dirigido a esa rama.

### Etapa 1. Obtener el código

GitHub Actions descarga el repositorio mediante `actions/checkout`.

### Etapa 2. Configurar el entorno

Se configura Node.js 24 y la caché de dependencias mediante `actions/setup-node`.

### Etapa 3. Instalar dependencias

Se ejecuta:

```bash
npm ci
```

Esto instala las dependencias respetando las versiones definidas en `package-lock.json`.

### Etapa 4. Análisis estático

Se ejecuta:

```bash
npm run lint
```

ESLint comprueba el código y detecta problemas de calidad antes de continuar.

### Etapa 5. Pruebas automatizadas

Se ejecuta:

```bash
npm test
```

Jest y Supertest verifican los endpoints y los principales comportamientos de la API. También generan un reporte de cobertura.

### Etapa 6. Construcción Docker

Se ejecuta:

```bash
docker build -t plantilla-devops-itla:${GITHUB_SHA} .
```

Se comprueba que la imagen pueda construirse correctamente.

### Etapa 7. Despliegue

Si las etapas anteriores terminan correctamente y el evento corresponde a un `push` a `main`, se ejecuta el segundo trabajo del pipeline.

GitHub Actions utiliza:

- `actions/configure-pages`
- `actions/upload-pages-artifact`
- `actions/deploy-pages`

El contenido de `public/` se publica en GitHub Pages.

## 10. Despliegue y limitaciones de GitHub Pages

GitHub Pages aloja únicamente el frontend estático ubicado en `public/`.

No ejecuta Node.js, Express ni SQLite. Por tanto, publicar el frontend en Pages no significa que el backend también esté desplegado.

Para publicar el sistema completo se necesita alojar la API y su base de datos en un entorno compatible con Node.js y almacenamiento persistente.

Para activar GitHub Pages:

1. Entrar al repositorio en GitHub.
2. Abrir Settings.
3. Seleccionar Pages.
4. Configurar Source como GitHub Actions.
5. Realizar un push a `main`.
6. Comprobar la ejecución del workflow en Actions.

## 11. Resultados de las verificaciones locales

Última verificación local documentada:

| Control | Resultado |
|---|---|
| ESLint | Sin errores |
| Jest | 10 pruebas aprobadas |
| Cobertura de líneas | 95.16 % |
| Construcción Docker | Exitosa |

Estos resultados corresponden a la ejecución local realizada durante el desarrollo. La ejecución remota de GitHub Actions queda pendiente de validación.

## 12. Mejoras futuras

- Publicación automatizada de imágenes en GitHub Container Registry (GHCR).
- Despliegue automatizado del backend.
- Incorporación de alertas de monitoreo.
- Ampliación de pruebas de integración.
- Definición de umbrales mínimos de cobertura.
- Documentación de operaciones y mantenimiento.
- Gestión segura de variables de entorno y secretos.

## 13. Autoría

Proyecto académico desarrollado para la asignatura de DevOps del Instituto Tecnológico de las Américas (ITLA).
