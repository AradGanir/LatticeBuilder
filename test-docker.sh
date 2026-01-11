#!/bin/bash
# Simple validation script for Docker setup

set -e

echo "======================================"
echo "  LatticeBuilder Docker Validation"
echo "======================================"
echo ""

# Check Docker
echo "1. Checking Docker installation..."
if ! command -v docker &> /dev/null; then
    echo "   ❌ Docker not found. Please install Docker first."
    exit 1
fi
echo "   ✓ Docker found: $(docker --version)"

# Check Docker Compose
echo ""
echo "2. Checking Docker Compose..."
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "   ⚠️  Docker Compose not found. You can still use 'docker build' and 'docker run'."
else
    if command -v docker-compose &> /dev/null; then
        echo "   ✓ Docker Compose found: $(docker-compose --version)"
    else
        echo "   ✓ Docker Compose found: $(docker compose version)"
    fi
fi

# Validate docker-compose.yml
echo ""
echo "3. Validating docker-compose.yml..."
if docker compose config > /dev/null 2>&1 || docker-compose config > /dev/null 2>&1; then
    echo "   ✓ docker-compose.yml is valid"
else
    echo "   ❌ docker-compose.yml has errors"
    exit 1
fi

# Check Dockerfile
echo ""
echo "4. Checking Dockerfile..."
if [ -f "Dockerfile" ]; then
    echo "   ✓ Dockerfile found"
else
    echo "   ❌ Dockerfile not found"
    exit 1
fi

# Check required files
echo ""
echo "5. Checking required files..."
REQUIRED_FILES=(
    "docker-entrypoint.sh"
    "backend/main.py"
    "backend/requirements.txt"
    "backend/database.py"
    "frontend/package.json"
    "sage_scripts"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -e "$file" ]; then
        echo "   ✓ $file"
    else
        echo "   ❌ $file missing"
        exit 1
    fi
done

# Check ports
echo ""
echo "6. Checking if ports are available..."
if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "   ⚠️  Port 5173 is already in use. You'll need to change FRONTEND_PORT."
else
    echo "   ✓ Port 5173 is available"
fi

if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "   ⚠️  Port 8000 is already in use. You'll need to change BACKEND_PORT."
else
    echo "   ✓ Port 8000 is available"
fi

echo ""
echo "======================================"
echo "  Validation Complete!"
echo "======================================"
echo ""
echo "To build and run:"
echo "  docker-compose up -d"
echo ""
echo "To build manually:"
echo "  docker build -t latticebuilder:latest ."
echo ""
echo "Note: First build takes 10-15 minutes due to SageMath."
echo ""
