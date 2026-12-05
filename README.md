# Plantilla DevOps — ITLA 2026-C-3

Aplicación web de gestión de tareas desarrollada como proyecto académico para demostrar la implementación de prácticas DevOps, integración continua (CI), entrega continua (CD), pruebas automatizadas, análisis estático, contenedorización, publicación de imágenes Docker y despliegue automatizado.

<p align="center">
  <strong>Node.js 24 · Express · SQLite · Jest · Docker · GitHub Actions</strong>
</p>

## 1. Información general

| Campo | Descripción |
|---|---|
| Proyecto | Plantilla DevOps — ITLA |
| Institución | Instituto Tecnológico de las Américas (ITLA) |
| Período académico | 2026-C-3 |
| Aplicación | Sistema de gestión de tareas |
| Arquitectura | Aplicación web con API REST |
| Entorno | Node.js 24 |
| Base de datos | SQLite |
| Integración continua | GitHub Actions |
| Registro de contenedores | GitHub Container Registry |
| Despliegue web | GitHub Pages |

### Descripción

El proyecto implementa una aplicación de gestión de tareas con una API REST desarrollada en Node.js y Express, persistencia mediante SQLite e interfaz web estática.

Su infraestructura DevOps automatiza el análisis de código, las pruebas, la construcción de imágenes Docker, su publicación en GitHub Container Registry y el despliegue del frontend en GitHub Pages.

También incorpora un mecanismo de alertas que crea o actualiza una incidencia (Issue) de GitHub cuando alguno de los trabajos principales del pipeline falla.

## 2. Objetivos

### Objetivo general

Implementar un flujo DevOps que integre desarrollo, pruebas, construcción, publicación y despliegue automatizado de una aplicación web.

### Objetivos específicos

- Desarrollar una API REST para administrar tareas.
- Implementar persistencia de datos utilizando SQLite.
- Automatizar el análisis estático mediante ESLint.
- Ejecutar pruebas automatizadas con Jest y Supertest.
- Construir una imagen de producción mediante Docker.
- Publicar imágenes en GitHub Container Registry (GHCR).
- Automatizar el despliegue del frontend con GitHub Pages.
- Incorporar alertas automáticas ante fallos del pipeline.
- Mantener el código y la infraestructura versionados mediante Git y GitHub.

## 3. Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| Node.js 24 | Entorno de ejecución |
| Express 4 | Servidor y API REST |
| SQLite | Persistencia de información |
| better-sqlite3 | Acceso a la base de datos |
| HTML, CSS y JavaScript | Interfaz web |
| Jest 30 | Pruebas automatizadas |
| Supertest | Pruebas HTTP |
| ESLint 10 | Análisis estático |
| Docker | Contenedorización |
| Docker Buildx | Construcción de imágenes |
| GitHub Actions | Automatización CI/CD |
| GitHub Container Registry | Almacenamiento de imágenes |
| GitHub Pages | Publicación del frontend |
| Git | Control de versiones |

## 4. Arquitectura del proyecto

La aplicación está organizada en componentes independientes:

- **Interfaz web:** presenta la lista de tareas y permite interactuar con la API.
- **Servidor:** inicia Express y expone la aplicación.
- **API REST:** procesa las operaciones de gestión de tareas.
- **Base de datos:** almacena las tareas mediante SQLite.
- **Pruebas:** verifican los endpoints y comportamientos principales.
- **Infraestructura DevOps:** automatiza calidad, pruebas, Docker, publicación y despliegue.

Para consultar los componentes y sus relaciones:

[Ver documentación de arquitectura](docs/ARQUITECTURA.md).

### Estructura de directorios

```text
plantilla-devops-itla/
├── .github/
│   └── workflows/
│       └── ci.yml
├── database/
│   └── tareas.db
├── docs/
│   ├── ARQUITECTURA.md
│   └── CI-CD.md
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

Los archivos de base de datos, sus archivos auxiliares, las dependencias instaladas y los reportes de cobertura se excluyen del control de versiones según la configuración de `.gitignore`.

## 5. Requisitos previos

Para ejecutar el proyecto localmente:

- Node.js 24 o superior.
- npm.
- Git.

Para trabajar con contenedores:

- Docker Desktop o Docker Engine.

Verificar las versiones:

```bash
node --version
npm --version
git --version
docker --version
```

## 6. Instalación y ejecución local

### 6.1 Clonar el repositorio

```bash
git clone https://github.com/rosisarturo3-star/plantilla-devops-itla.git

cd plantilla-devops-itla
```

### 6.2 Instalar dependencias

```bash
npm ci
```

`npm ci` instala las dependencias definidas en `package-lock.json`, manteniendo una instalación reproducible.

### 6.3 Ejecutar el análisis estático

```bash
npm run lint
```

ESLint analiza el código fuente y comprueba el cumplimiento de las reglas configuradas.

### 6.4 Ejecutar las pruebas

```bash
npm test
```

Jest ejecuta las pruebas automatizadas y genera un reporte de cobertura.

### 6.5 Iniciar la aplicación

```bash
npm start
```

La aplicación estará disponible en:

http://localhost:3000

Para detener el servidor se puede utilizar `Ctrl + C`.

## 7. API REST

La aplicación expone los siguientes endpoints:

| Método | Endpoint | Descripción | Respuesta principal |
|---|---|---|---|
| GET | `/health` | Comprueba el servicio y la base de datos | 200 / 503 |
| GET | `/metrics` | Consulta métricas de ejecución | 200 |
| GET | `/api/tareas` | Obtiene todas las tareas | 200 |
| POST | `/api/tareas` | Crea una tarea | 201 / 400 |
| PATCH | `/api/tareas/:id` | Alterna el estado de una tarea | 200 / 404 |
| DELETE | `/api/tareas/:id` | Elimina una tarea | 204 / 404 |

### 7.1 Comprobar la salud del servicio

```bash
curl http://localhost:3000/health
```

Respuesta esperada:

```json
{
  "estado": "ok",
  "baseDatos": "conectada"
}
```

### 7.2 Consultar tareas

```bash
curl http://localhost:3000/api/tareas
```

### 7.3 Crear una tarea

```bash
curl -X POST http://localhost:3000/api/tareas \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Configurar CI/CD"}'
```

### 7.4 Cambiar el estado de una tarea

```bash
curl -X PATCH http://localhost:3000/api/tareas/1
```

Esta operación alterna el valor de `completada`.

### 7.5 Eliminar una tarea

```bash
curl -X DELETE http://localhost:3000/api/tareas/1
```

Una eliminación exitosa devuelve HTTP 204.

### 7.6 Consultar métricas

```bash
curl http://localhost:3000/metrics
```

Las métricas incluyen:

- Total de solicitudes recibidas.
- Total de respuestas HTTP con errores 5xx.
- Cantidad de tareas almacenadas.
- Tiempo de actividad del proceso en segundos.

Los contadores de solicitudes, errores y tiempo de actividad se mantienen en memoria y se reinician cuando se reinicia el servidor.

## 8. Base de datos y persistencia

El sistema utiliza SQLite mediante `better-sqlite3`.

Ruta predeterminada:

```text
database/tareas.db
```

La tabla `tareas` contiene:

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Identificador principal |
| titulo | TEXT | Nombre de la tarea |
| completada | INTEGER | Estado de la tarea |
| creada_en | TEXT | Fecha de creación |

La base de datos se inicializa automáticamente y utiliza el modo WAL (Write-Ahead Logging).

También es posible configurar una ruta diferente mediante la variable de entorno `DB_PATH`.

En Docker se utiliza un volumen para conservar los datos entre recreaciones del contenedor.

## 9. Contenedorización con Docker

El proyecto incluye un Dockerfile multietapa basado en Node.js 24.

### Características

- Etapa de construcción de dependencias.
- Instalación de herramientas necesarias para compilar `better-sqlite3`.
- Instalación exclusiva de dependencias de producción.
- Imagen final basada en `node:24-bookworm-slim`.
- Ejecución con el usuario no privilegiado `node`.
- Puerto de aplicación 3000.
- Volumen persistente para SQLite.
- Comprobación de salud mediante `/health`.

### 9.1 Construir la imagen

```bash
docker build -t plantilla-devops-itla:latest .
```

### 9.2 Crear un volumen persistente

```bash
docker volume create tareas_data
```

### 9.3 Ejecutar el contenedor

```bash
docker run -d \
  --name tareas-devops \
  -p 3000:3000 \
  -v tareas_data:/app/database \
  plantilla-devops-itla:latest
```

### 9.4 Consultar el estado

```bash
docker ps
```

### 9.5 Consultar los registros

```bash
docker logs tareas-devops
```

### 9.6 Detener y eliminar el contenedor

```bash
docker stop tareas-devops
docker rm tareas-devops
```

El volumen `tareas_data` permanece disponible aunque se elimine el contenedor.

## 10. Integración y entrega continua (CI/CD)

La automatización se encuentra definida en:

```text
.github/workflows/ci.yml
```

El workflow se activa automáticamente mediante:

- `push` a la rama `main`.
- `pull_request` dirigido a la rama `main`.

El pipeline está compuesto por cuatro trabajos:

| Trabajo | Responsabilidad |
|---|---|
| `build-test` | Instalar dependencias, ejecutar ESLint, Jest y construir Docker |
| `publish-ghcr` | Publicar la imagen en GitHub Container Registry |
| `deploy-pages` | Desplegar el frontend en GitHub Pages |
| `failure-alert` | Crear o actualizar una incidencia cuando falla un trabajo principal |

### Flujo de ejecución

1. GitHub Actions obtiene el código.
2. Configura Node.js 24.
3. Instala las dependencias mediante `npm ci`.
4. Ejecuta ESLint.
5. Ejecuta las pruebas automatizadas.
6. Construye la imagen Docker.
7. Publica la imagen en GHCR cuando se realiza un push a `main`.
8. Despliega el frontend en GitHub Pages cuando se realiza un push a `main`.
9. Si alguno de los trabajos principales falla, crea o actualiza una alerta en GitHub Issues.

La publicación y el despliegue dependen de la aprobación del trabajo `build-test`.

Para ver el funcionamiento detallado, consultar:

[Documentación del pipeline CI/CD](docs/CI-CD.md).

## 11. Publicación en GitHub Container Registry

Las imágenes se publican en:

```text
ghcr.io/rosisarturo3-star/plantilla-devops-itla
```

El workflow utiliza:

- Docker Buildx.
- `docker/login-action`.
- `docker/metadata-action`.
- `docker/build-push-action`.
- El secreto automático `GITHUB_TOKEN`.

Permisos específicos del trabajo:

```yaml
permissions:
  contents: read
  packages: write
```

### Etiquetas publicadas

| Etiqueta | Descripción |
|---|---|
| `latest` | Última imagen publicada |
| `sha-4369384` | Imagen asociada al commit verificado |

Consultar el paquete:

[GitHub Container Registry — plantilla-devops-itla](https://github.com/rosisarturo3-star/plantilla-devops-itla/pkgs/container/plantilla-devops-itla).

Para descargar la imagen:

```bash
docker pull ghcr.io/rosisarturo3-star/plantilla-devops-itla:latest
```

Para ejecutarla:

```bash
docker volume create tareas_data

docker run -d \
  --name tareas-devops \
  -p 3000:3000 \
  -v tareas_data:/app/database \
  ghcr.io/rosisarturo3-star/plantilla-devops-itla:latest
```

Si el paquete requiere autenticación, primero hay que iniciar sesión en GHCR con una cuenta que tenga permisos de lectura.

## 12. Despliegue en GitHub Pages

El frontend estático se publica desde el directorio:

```text
public/
```

El workflow utiliza:

- `actions/configure-pages`.
- `actions/upload-pages-artifact`.
- `actions/deploy-pages`.

El despliegue se ejecuta automáticamente después de que `build-test` finaliza correctamente y el evento es un push a `main`.

### URL publicada

https://rosisarturo3-star.github.io/plantilla-devops-itla/

### Limitación arquitectónica

GitHub Pages proporciona alojamiento de archivos estáticos. No ejecuta Node.js, Express ni SQLite.

Por ello, la URL pública ofrece una versión de demostración de la interfaz. El backend debe ejecutarse en un servidor Node.js independiente para habilitar las operaciones reales de gestión de tareas.

## 13. Sistema de alertas ante fallos

El trabajo `failure-alert` supervisa los resultados de:

- `build-test`.
- `publish-ghcr`.
- `deploy-pages`.

Cuando alguno de estos trabajos termina con resultado `failure` en un push a `main`, el workflow utiliza `actions/github-script` para crear o actualizar una incidencia en GitHub Issues.

La alerta incluye:

- Rama afectada.
- Hash del commit.
- Enlace a la ejecución de GitHub Actions.
- Identificación de los trabajos fallidos.

Se utilizan permisos específicos:

```yaml
permissions:
  contents: read
  issues: write
  actions: read
```

Si todos los trabajos principales terminan correctamente, la alerta no se ejecuta.

## 14. Pruebas y validación

El proyecto incorpora pruebas automatizadas con Jest y Supertest.

Las diez pruebas implementadas verifican:

1. Disponibilidad del servicio y conexión con SQLite.
2. Creación correcta de una tarea.
3. Rechazo de solicitudes sin título.
4. Rechazo de títulos vacíos.
5. Consulta de tareas registradas.
6. Cambio del estado de una tarea.
7. Respuesta ante tareas inexistentes al actualizar.
8. Eliminación correcta de una tarea.
9. Respuesta ante tareas inexistentes al eliminar.
10. Consulta de métricas.

Las pruebas utilizan una base de datos SQLite en memoria, independiente de la base de datos de desarrollo.

### Resultado de la ejecución CI/CD

| Verificación | Resultado |
|---|---|
| ESLint | Aprobado |
| Jest | Aprobado |
| Construcción Docker | Aprobada |
| Publicación GHCR | Aprobada |
| Despliegue GitHub Pages | Aprobado |
| Pipeline completo | `success` |

### Ejecución final verificada

| Campo | Resultado |
|---|---|
| Run ID | `47475799743` |
| Commit | `4369384` |
| Estado | `completed` |
| Conclusión | `success` |
| GHCR | Publicación verificada |
| GitHub Pages | HTTP 200 |
| Repositorio | Sincronizado |
| Directorio de trabajo | Limpio |

La ejecución remota puede consultarse aquí:

[Ver ejecución CI/CD en GitHub Actions](https://github.com/rosisarturo3-star/plantilla-devops-itla/actions/runs/47475799743).

## 15. Seguridad y consideraciones operativas

- La aplicación utiliza parámetros SQL para las operaciones de base de datos.
- Docker ejecuta el proceso con un usuario sin privilegios de administrador.
- Los permisos de GitHub Actions se limitan según las necesidades de cada trabajo.
- La autenticación para publicar imágenes utiliza `GITHUB_TOKEN`.
- Los archivos de base de datos y dependencias no se incorporan al repositorio.
- El proyecto no implementa autenticación de usuarios ni autorización por roles.
- Las métricas son básicas y se mantienen en memoria.
- GitHub Pages no aloja el backend.

Estas consideraciones deben tenerse en cuenta antes de utilizar la aplicación en un entorno de producción expuesto a Internet.

## 16. Mejoras futuras

- Desplegar el backend en una plataforma compatible con Node.js y almacenamiento persistente.
- Incorporar autenticación y autorización.
- Ampliar las pruebas de integración.
- Establecer umbrales mínimos de cobertura.
- Incorporar monitoreo externo y métricas persistentes.
- Añadir políticas de retención y mantenimiento de imágenes Docker.
- Ampliar la documentación operativa y de recuperación.

## 17. Documentación complementaria

- [Arquitectura del sistema](docs/ARQUITECTURA.md).
- [Pipeline CI/CD](docs/CI-CD.md).

## 18. Repositorio y despliegue

| Recurso | Enlace |
|---|---|
| Código fuente | [GitHub](https://github.com/rosisarturo3-star/plantilla-devops-itla) |
| Aplicación publicada | [GitHub Pages](https://rosisarturo3-star.github.io/plantilla-devops-itla/) |
| Ejecución CI/CD | [GitHub Actions](https://github.com/rosisarturo3-star/plantilla-devops-itla/actions/runs/47475799743) |
| Imagen Docker | [GHCR](https://github.com/rosisarturo3-star/plantilla-devops-itla/pkgs/container/plantilla-devops-itla) |

## 19. Autoría

Proyecto académico desarrollado para la asignatura de DevOps del Instituto Tecnológico de las Américas (ITLA), período 2026-C-3.

**Autor:** Fernando Arturo Rosis

**Repositorio:** [rosisarturo3-star/plantilla-devops-itla](https://github.com/rosisarturo3-star/plantilla-devops-itla).

---

<p align="center">
  <strong>Plantilla DevOps — ITLA 2026-C-3</strong><br>
  Integración continua · Entrega continua · Automatización · Contenedores
</p>
