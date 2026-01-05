# Multi-stage build for DraftDrop

# Stage 1: Build client
FROM node:20-alpine AS client-builder
WORKDIR /app
# Copy workspace files
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/
COPY shared/package*.json ./shared/
RUN npm ci
COPY client/ ./client/
COPY shared/ ./shared/
RUN npm run build --workspace client

# Stage 2: Build server
FROM node:20-alpine AS server-builder
WORKDIR /app
# Copy workspace files
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/
COPY shared/package*.json ./shared/
RUN npm ci
COPY server/ ./server/
COPY shared/ ./shared/
RUN npm run build --workspace server

# Stage 3: Production image
FROM node:20-alpine
WORKDIR /app

# Copy workspace package files
COPY package*.json ./
COPY server/package*.json ./server/
COPY shared/package*.json ./shared/
RUN npm ci --omit=dev --workspace server --workspace shared

# Copy built server
COPY --from=server-builder /app/server/dist ./server/dist

# Copy built client
COPY --from=client-builder /app/client/dist ./client/dist

# Expose port
EXPOSE 4000

# Set production environment
ENV NODE_ENV=production

# Start server
CMD ["node", "server/dist/index.js"]
