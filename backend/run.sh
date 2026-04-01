#!/bin/bash

# Activate virtual environment
source venv/bin/activate

# Run database migrations
echo "Running database migrations..."
alembic upgrade head

# Check if migrations succeeded
if [ $? -ne 0 ]; then
    echo "Database migrations failed. Exiting."
    exit 1
fi

echo "Database migrations completed successfully."
echo "Starting FastAPI server..."

# Run the FastAPI application
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
