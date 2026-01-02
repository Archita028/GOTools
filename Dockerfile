# --- STAGE 1: Build the React Frontend ---
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
# Copy only package files first to leverage Docker cache
COPY doc-converter-frontend/package*.json ./
RUN npm install
# Copy the rest of the frontend source and build
COPY doc-converter-frontend/ ./
RUN npm run build

# --- STAGE 2: Setup the Python Backend & Final Image ---
FROM python:3.11-slim
WORKDIR /app

# Install Linux system dependencies (LibreOffice & Ghostscript)
RUN apt-get update && apt-get install -y \
    libreoffice \
    ghostscript \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY pdf-backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source code
COPY pdf-backend/ ./backend

# Copy the built React files from the first stage into a 'static' folder
COPY --from=frontend-builder /app/frontend/dist ./static

# Ensure the temp storage directory exists
RUN mkdir -p /app/temp_storage && chmod 777 /app/temp_storage

EXPOSE 8000

# Start the application using Uvicorn
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]