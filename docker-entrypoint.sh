#!/bin/bash
set -e

echo "======================================"
echo "   LatticeBuilder Docker Container    "
echo "======================================"
echo ""

# Display configuration
echo "Configuration:"
echo "  Frontend Port: ${FRONTEND_PORT}"
echo "  Backend Port:  ${BACKEND_PORT}"
echo "  Database:      ${DATABASE_URL}"
echo ""

# Start backend server in background
echo "Starting backend server on port ${BACKEND_PORT}..."
cd /app/backend
python3 -m uvicorn main:app \
  --host 0.0.0.0 \
  --port "${BACKEND_PORT}" \
  --log-level info &

BACKEND_PID=$!
echo "Backend started (PID: ${BACKEND_PID})"

# Wait for backend to be ready
echo "Waiting for backend to be ready..."
for i in {1..30}; do
  if curl -s http://localhost:${BACKEND_PORT}/health > /dev/null 2>&1; then
    echo "Backend is ready!"
    break
  fi
  sleep 1
done

# Serve frontend static files using Python's http.server
echo "Starting frontend server on port ${FRONTEND_PORT}..."
cd /app/frontend/dist
python3 -m http.server "${FRONTEND_PORT}" &

FRONTEND_PID=$!
echo "Frontend started (PID: ${FRONTEND_PID})"

echo ""
echo "======================================"
echo "   LatticeBuilder is running!         "
echo "======================================"
echo ""
echo "  Frontend: http://localhost:${FRONTEND_PORT}"
echo "  Backend:  http://localhost:${BACKEND_PORT}"
echo "  API Docs: http://localhost:${BACKEND_PORT}/docs"
echo ""
echo "Press Ctrl+C to stop"
echo ""

# Cleanup function
cleanup() {
  echo ""
  echo "Shutting down..."
  kill $BACKEND_PID 2>/dev/null || true
  kill $FRONTEND_PID 2>/dev/null || true
  echo "Stopped."
  exit 0
}

trap cleanup SIGTERM SIGINT

# Wait for processes
wait
