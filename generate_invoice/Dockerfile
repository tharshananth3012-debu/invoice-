# ---------- Stage 1: Build React Frontend ----------
FROM node:18 AS frontend-builder

WORKDIR /frontend

# Copy only package files first (better caching for npm install)
COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps

# Copy frontend source
COPY public ./public
COPY src ./src

# Build optimized production React app
RUN npm run build


# ---------- Stage 2: Backend + Frontend ----------
FROM python:3.11-slim

WORKDIR /app

# Install system deps
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential curl && \
    rm -rf /var/lib/apt/lists/*

# Install backend dependencies
COPY Invoice-Backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt gunicorn uvicorn

# Copy backend code
COPY Invoice-Backend ./Invoice-Backend

# Copy frontend build into backend folder so FastAPI can serve it
COPY --from=frontend-builder /frontend/build ./Invoice-Backend/frontend_build

# Expose port
EXPOSE 8000

# Run FastAPI backend with Gunicorn + Uvicorn workers
CMD ["gunicorn", "api:app", "-w", "2", "-k", "uvicorn.workers.UvicornWorker", "-b", "0.0.0.0:8000", "--chdir", "Invoice-Backend"]
