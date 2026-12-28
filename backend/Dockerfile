FROM python:3.11-slim

WORKDIR /app

# Modules are imported as "routes...", "models...", so src must be on the path
ENV PYTHONPATH=/app/src

# Install OS dependencies (optional)
RUN apt-get update && apt-get install -y build-essential

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY . .

# Expose API port
EXPOSE 8000

# Run FastAPI using uvicorn
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]

