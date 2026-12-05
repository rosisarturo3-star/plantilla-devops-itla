# ==========================================
# ETAPA 1: Construcción de dependencias
# ==========================================
FROM node:24-bookworm-slim AS builder

WORKDIR /app

# Herramientas necesarias para compilar better-sqlite3
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       python3 \
       make \
       g++ \
    && rm -rf /var/lib/apt/lists/*

# Instalar dependencias de producción
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ==========================================
# ETAPA 2: Imagen de producción
# ==========================================
FROM node:24-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/database/tareas.db

# Copiar dependencias compiladas
COPY --from=builder --chown=node:node /app/node_modules ./node_modules

# Copiar aplicación
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node public ./public

# Preparar directorio persistente de SQLite
RUN mkdir -p /app/database \
    && chown -R node:node /app/database

# Puerto de la aplicación
EXPOSE 3000

# Volumen persistente
VOLUME ["/app/database"]

# Ejecutar sin privilegios de administrador
USER node

# Comprobación de salud
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "src/server.js"]
