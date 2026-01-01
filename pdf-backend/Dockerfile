# Use Python image
FROM python:3.10-slim

# Install System dependencies (Ghostscript & LibreOffice)
RUN apt-get update && apt-get install -y \
    ghostscript \
    libreoffice \
    && apt-get clean

# Set working directory
WORKDIR /app

# Copy and install Python requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the code
COPY . .

# Run the app with Gunicorn
CMD ["gunicorn", "main:app", "-w", "4", "-k", "uvicorn.workers.UvicornWorker", "--bind", "0.0.0.0:8000"]