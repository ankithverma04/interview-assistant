#!/bin/bash

# Start Flask backend in the background
echo "Starting Flask backend on port 5001..."
cd flask_backend && python app.py &
FLASK_PID=$!

# Wait a moment for Flask to start
sleep 2

# Start Vite dev server
echo "Starting Vite dev server on port 5000..."
node vite-dev-server.js &
VITE_PID=$!

# Function to cleanup on exit
cleanup() {
    echo "Shutting down servers..."
    kill $FLASK_PID 2>/dev/null
    kill $VITE_PID 2>/dev/null
    exit
}

# Trap exit signals
trap cleanup SIGINT SIGTERM EXIT

# Wait for both processes
wait
