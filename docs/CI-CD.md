# Integración y entrega continua (CI/CD)

## 1. Introducción

Este documento describe el pipeline de integración y entrega continua implementado en Plantilla DevOps — ITLA 2026-C-3.

La automatización utiliza GitHub Actions para ejecutar controles de calidad, pruebas automatizadas, construcción Docker, publicación de imágenes en GitHub Container Registry y despliegue del frontend en GitHub Pages.

También incorpora un mecanismo de notificación ante fallos mediante GitHub Issues.

## 2. Ubicación del workflow

El archivo de configuración se encuentra en:

```text
.github/workflows/ci.yml
```

Nombre del workflow:

```yaml
name: CI/CD
```

## 3. Eventos que activan el pipeline

El workflow se ejecuta ante los siguientes eventos:

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
```

Esto permite verificar cambios antes de integrarlos y ejecutar el proceso de entrega cuando se actualiza la rama principal.

### Comportamiento por evento

| Trabajo | Push a main | Pull request a main |
|---|---|---|
| build-test | Sí | Sí |
| publish-ghcr | Sí | No |
| deploy-pages | Sí | No |
| failure-alert | Si existe un fallo | No |

La publicación y el despliegue están condicionados a que el evento sea un `push` a `main`.

## 4. Diagrama general del pipeline

```mermaid
flowchart TD
    A["Push a main o Pull Request"]
    B["GitHub Actions"]
    C["build-test"]
    D["Instalar dependencias"]
    E["ESLint"]
    F["Jest y Supertest"]
    G["Construcción Docker"]
    H{"¿Build y pruebas exitosos?"}
    I["Publicar imagen GHCR"]
    J["Desplegar GitHub Pages"]
    K{"¿Algún trabajo principal falló?"}
    L["Crear o actualizar Issue"]
    M["Pipeline completado"]

    A --> B --> C --> D --> E --> F --> G --> H
    H -->|Sí, push a main| I
    H -->|Sí, push a main| J
    H -->|No| K
    I --> K
    J --> K
    K -->|Sí| L
    K -->|No| M
    L --> M
```

En un pull request, los trabajos de publicación y despliegue no se ejecutan. El trabajo de alertas también está restringido a eventos `push` en `main`.

## 5. Trabajo 1: build-test

Nombre visible:

```text
Calidad, pruebas y Docker
```

Responsabilidad: validar que la aplicación puede instalarse, superar los controles de calidad, pasar las pruebas y construirse como imagen Docker.

### Pasos

**1. Obtener el código**

```yaml
uses: actions/checkout@v4
```

Descarga el contenido del repositorio.

**2. Configurar Node.js**

```yaml
uses: actions/setup-node@v4
with:
  node-version: 24
  cache: npm
```

Prepara Node.js 24 y habilita la caché de npm.

**3. Instalar dependencias**

```bash
npm ci
```

Instala las dependencias utilizando el archivo `package-lock.json`.

**4. Análisis estático**

```bash
npm run lint
```

Ejecuta ESLint para detectar problemas de calidad del código.

**5. Pruebas automatizadas**

```bash
npm test
```

Ejecuta Jest y Supertest para verificar los endpoints y los principales comportamientos de la API.

El comando también genera un reporte de cobertura.

**6. Construcción Docker**

```bash
docker build -t plantilla-devops-itla:${GITHUB_SHA} .
```

Comprueba que la imagen Docker puede construirse correctamente.

Este trabajo constituye una condición previa para los trabajos de publicación y despliegue.

## 6. Trabajo 2: publish-ghcr

Nombre visible:

```text
Publicar imagen en GHCR
```

Responsabilidad: construir y publicar la imagen Docker en GitHub Container Registry.

### Condiciones

El trabajo depende de `build-test` y solamente se ejecuta cuando el evento es un push a `main`.

### Permisos

```yaml
permissions:
  contents: read
  packages: write
```

`packages: write` permite publicar imágenes en el registro.

### Herramientas utilizadas

- Docker Buildx.
- docker/setup-buildx-action.
- docker/login-action.
- docker/metadata-action.
- docker/build-push-action.

### Autenticación

La autenticación se realiza contra:

```text
ghcr.io
```

Se utiliza el usuario que ejecuta el workflow y el secreto automático:

```yaml
password: ${{ secrets.GITHUB_TOKEN }}
```

No es necesario almacenar manualmente una contraseña de GHCR en el repositorio.

### Etiquetado

El workflow genera las siguientes etiquetas:

```yaml
tags: |
  type=raw,value=latest
  type=sha
```

Ejemplo de etiquetas publicadas:

```text
latest
sha-4369384
```

### Imagen publicada

```text
ghcr.io/rosisarturo3-star/plantilla-devops-itla
```

Consultar el paquete:

https://github.com/rosisarturo3-star/plantilla-devops-itla/pkgs/container/plantilla-devops-itla

### Descargar la imagen

```bash
docker pull ghcr.io/rosisarturo3-star/plantilla-devops-itla:latest
```

### Ejecutar la imagen

```bash
docker volume create tareas_data

docker run -d \
  --name tareas-devops \
  -p 3000:3000 \
  -v tareas_data:/app/database \
  ghcr.io/rosisarturo3-star/plantilla-devops-itla:latest
```

## 7. Trabajo 3: deploy-pages

Nombre visible:

```text
Despliegue a GitHub Pages
```

Responsabilidad: publicar automáticamente los archivos estáticos del frontend.

### Condiciones

Depende de `build-test` y se ejecuta únicamente mediante un push a `main`.

### Permisos

```yaml
permissions:
  contents: read
  pages: write
  id-token: write
```

Estos permisos permiten obtener el código, publicar el artefacto de Pages y completar el despliegue.

### Proceso

1. Obtener el código.
2. Configurar GitHub Pages.
3. Preparar un artefacto con los archivos de `public/`.
4. Publicar el artefacto.

### Acciones utilizadas

```yaml
actions/configure-pages@v5
actions/upload-pages-artifact@v3
actions/deploy-pages@v4
```

El artefacto utiliza un nombre asociado al identificador de ejecución y al intento de ejecución.

### URL publicada

https://rosisarturo3-star.github.io/plantilla-devops-itla/

### Consideración importante

GitHub Pages solamente aloja contenido estático. No ejecuta el servidor Node.js, Express ni SQLite.

El frontend publicado informa que se encuentra en modo de demostración y que el backend necesita un servidor Node.js independiente.

## 8. Trabajo 4: failure-alert

Nombre visible:

```text
Alertar fallos del pipeline
```

Responsabilidad: notificar automáticamente cuando falla alguno de los trabajos principales.

### Trabajos supervisados

- `build-test`.
- `publish-ghcr`.
- `deploy-pages`.

### Condiciones de ejecución

El trabajo utiliza `always()` para permitir la evaluación de los resultados de los trabajos anteriores, incluso cuando alguno falla.

Además, comprueba que:

- El evento sea `push`.
- La rama sea `main`.
- Al menos uno de los trabajos supervisados tenga resultado `failure`.

### Permisos

```yaml
permissions:
  contents: read
  issues: write
  actions: read
```

### Implementación

Se utiliza:

```yaml
actions/github-script@v7
```

El script consulta los Issues abiertos del repositorio.

Si encuentra una incidencia abierta con el título:

```text
Alerta DevOps: fallo en pipeline CI/CD
```

actualiza su contenido.

Si no existe, crea una nueva incidencia.

### Información de la alerta

La incidencia incluye:

- Rama donde ocurrió el fallo.
- Hash del commit.
- Enlace a la ejecución del workflow.
- Lista de trabajos fallidos.
- Indicación de revisar los registros de GitHub Actions.

Este mecanismo evita crear una incidencia nueva para cada fallo cuando ya existe una alerta abierta con el mismo título.

Cuando los trabajos principales terminan correctamente, la condición no se cumple y la alerta no se ejecuta.

## 9. Seguridad y permisos

El workflow utiliza permisos específicos por trabajo.

| Trabajo | Permisos |
|---|---|
| build-test | contents: read |
| publish-ghcr | contents: read, packages: write |
| deploy-pages | contents: read, pages: write, id-token: write |
| failure-alert | contents: read, issues: write, actions: read |

Este enfoque aplica el principio de privilegio mínimo: cada trabajo recibe los permisos necesarios para su responsabilidad.

## 10. Verificación del pipeline

La ejecución final documentada corresponde al commit:

```text
4369384
```

Identificador de ejecución:

```text
47475799743
```

### Resultados

| Trabajo | Resultado |
|---|---|
| Calidad, pruebas y Docker | SUCCESS |
| Publicar imagen en GHCR | SUCCESS |
| Despliegue a GitHub Pages | SUCCESS |
| Alertar fallos del pipeline | SKIPPED |

El resultado `SKIPPED` del trabajo de alertas es el comportamiento esperado cuando no se detectan fallos.

### Estado global

```json
{
  "conclusion": "success",
  "status": "completed"
}
```

Consultar la ejecución:

https://github.com/rosisarturo3-star/plantilla-devops-itla/actions/runs/47475799743

## 11. Verificación de GitHub Container Registry

La consulta de versiones del paquete confirmó la publicación de:

```text
latest
sha-4369384
```

Digest verificado:

```text
sha256:1351af913a2330a6bd489e75219dd395170892fe59958f94270f67d82feb8
```

La publicación se verificó mediante GitHub CLI con el permiso `read:packages`.

## 12. Verificación de GitHub Pages

La disponibilidad del sitio se comprobó mediante una solicitud HTTP:

```bash
curl -sS -L -o /dev/null \
  -w "HTTP: %{http_code}\nURL: %{url_effective}\nTiempo: %{time_total}s\n" \
  https://rosisarturo3-star.github.io/plantilla-devops-itla/
```

Resultado obtenido:

```text
HTTP: 200
URL: https://rosisarturo3-star.github.io/plantilla-devops-itla/
Tiempo: 0.200323s
```

## 13. Verificación del repositorio

Se verificó que la rama local `main` estuviera sincronizada con `origin/main`.

Resultado:

```text
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean
```

Último commit:

```text
4369384 feat: add GHCR publishing and CI/CD failure alerts
```

## 14. Advertencias no bloqueantes

Durante la ejecución se observaron avisos de obsolescencia relacionados con acciones que utilizan Node.js 20 y que están siendo ejecutadas en un entorno Node.js 24.

Estos avisos no impidieron la ejecución exitosa del pipeline.

Se recomienda revisar periódicamente las versiones de las acciones utilizadas y sus requisitos de compatibilidad.

## 15. Conclusión

La implementación del pipeline CI/CD permitió automatizar las principales etapas de validación y entrega de la aplicación.

Se verificó que el código supera el análisis estático y las pruebas automatizadas, que la imagen Docker puede construirse y publicarse en GHCR, y que el frontend puede desplegarse correctamente en GitHub Pages.

El mecanismo de alertas completa el flujo de gestión de fallos al permitir registrar y actualizar incidencias automáticamente cuando se detectan errores en los trabajos supervisados.

La ejecución final, identificada con el número `47475799743`, terminó con la conclusión `success`.

## 16. Recursos relacionados

- [README principal](../README.md).
- [Arquitectura del sistema](ARQUITECTURA.md).
- [Repositorio GitHub](https://github.com/rosisarturo3-star/plantilla-devops-itla).
- [GitHub Actions](https://github.com/rosisarturo3-star/plantilla-devops-itla/actions).
- [Ejecución final del pipeline](https://github.com/rosisarturo3-star/plantilla-devops-itla/actions/runs/47475799743).
- [Paquete GHCR](https://github.com/rosisarturo3-star/plantilla-devops-itla/pkgs/container/plantilla-devops-itla).
- [GitHub Pages](https://rosisarturo3-star.github.io/plantilla-devops-itla/).
