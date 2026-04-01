#!/bin/bash

# Script to run database migrations only

# Activate virtual environment
source venv/bin/activate

# Run database migrations
echo "Running database migrations..."
alembic upgrade head

# Check if migrations succeeded
if [ $? -ne 0 ]; then
    echo "Database migrations failed."
    exit 1
fi

echo "Database migrations completed successfully."
