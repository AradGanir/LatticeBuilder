# Multi-stage Dockerfile for LatticeBuilder with SageMath
# Final image size: ~4.3 GB (unavoidable due to SageMath)

# =============================================================================
# Stage 1: Build frontend
# =============================================================================
FROM node:18-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy package files
COPY frontend/package*.json ./

# Install dependencies
RUN npm ci

# Copy frontend source
COPY frontend/ ./

# Set backend API URL for production build
# In production, API calls go to same host on port 8000
ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=$VITE_API_URL

# Build for production
RUN npm run build

# =============================================================================
# Stage 2: Final image with SageMath + Backend + Frontend
# =============================================================================
FROM sagemath/sagemath:latest

# Install Python dependencies and setup
USER root

# Install system dependencies
RUN apt-get update && apt-get install -y \
    python3-pip \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Create app directory
WORKDIR /app

# Copy backend requirements
COPY backend/requirements.txt /app/backend/

# Install Python packages
RUN pip3 install --no-cache-dir -r /app/backend/requirements.txt

# Copy backend code
COPY backend/ /app/backend/
COPY sage_scripts/ /app/sage_scripts/

# Copy frontend build from previous stage
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Copy startup script
COPY docker-entrypoint.sh /app/
RUN chmod +x /app/docker-entrypoint.sh

# Environment variables with defaults
ENV FRONTEND_PORT=5173
ENV BACKEND_PORT=8000
ENV DATABASE_URL=sqlite:////app/data/latticebuilder.db

# Create data directory for database persistence
RUN mkdir -p /app/data && chown -R sage:sage /app/data

# Expose ports (can be overridden)
EXPOSE 5173 8000

# Switch to sage user for security
USER sage

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:${BACKEND_PORT}/health || exit 1

# Start both backend and frontend
ENTRYPOINT ["/app/docker-entrypoint.sh"]
