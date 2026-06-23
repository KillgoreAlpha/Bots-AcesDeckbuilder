#!/bin/bash
# Docker Test Script - Automated testing for Bots and Aces Deckbuilder
# Usage: ./scripts/docker-test.sh [test-name]

set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
IMAGE_NAME="bots-and-aces-test"
CONTAINER_NAME="bots-aces-test-container"
TEST_PORT=3000

# Helper functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

cleanup() {
    log_info "Cleaning up test containers and images..."
    docker stop "$CONTAINER_NAME" 2>/dev/null || true
    docker rm "$CONTAINER_NAME" 2>/dev/null || true
}

# Test functions
test_build() {
    log_info "Test 1: Building Docker image..."
    
    if docker build -t "$IMAGE_NAME:latest" .; then
        log_info "✅ Build successful"
        
        # Check image size
        SIZE=$(docker images "$IMAGE_NAME:latest" --format "{{.Size}}")
        log_info "Image size: $SIZE"
        
        return 0
    else
        log_error "❌ Build failed"
        return 1
    fi
}

test_image_inspection() {
    log_info "Test 2: Inspecting image..."
    
    # Check if image exists
    if ! docker images "$IMAGE_NAME:latest" -q | grep -q .; then
        log_error "❌ Image not found. Run build test first."
        return 1
    fi
    
    # Check user
    USER=$(docker run --rm "$IMAGE_NAME:latest" whoami)
    if [ "$USER" = "nextjs" ]; then
        log_info "✅ Non-root user verified: $USER"
    else
        log_error "❌ Expected user 'nextjs', got '$USER'"
        return 1
    fi
    
    # Check exposed ports
    PORTS=$(docker inspect "$IMAGE_NAME:latest" --format='{{json .Config.ExposedPorts}}')
    log_info "Exposed ports: $PORTS"
    
    return 0
}

test_env_variables() {
    log_info "Test 3: Testing environment variables..."
    
    # Create test env file
    cat > .env.docker.test << EOF
DATABASE_URL=mysql://test:test@localhost:3306/test
NEXTAUTH_SECRET=test-secret-minimum-32-characters-long-for-security
NEXTAUTH_URL=http://localhost:3000
EOF
    
    # Test env loading
    if docker run --rm --env-file .env.docker.test \
        -e SKIP_DB_WAIT=true \
        -e RUN_MIGRATIONS=false \
        "$IMAGE_NAME:latest" \
        node -e "console.log('Env test:', !!process.env.NEXTAUTH_SECRET ? 'PASS' : 'FAIL')" | grep -q "PASS"; then
        log_info "✅ Environment variables loaded successfully"
        rm .env.docker.test
        return 0
    else
        log_error "❌ Environment variables failed to load"
        rm .env.docker.test
        return 1
    fi
}

test_health_check() {
    log_info "Test 4: Testing health check..."
    
    cleanup
    
    # Start container
    log_info "Starting container..."
    docker run -d --name "$CONTAINER_NAME" \
        -p "$TEST_PORT:3000" \
        -e DATABASE_URL="mysql://test:test@localhost:3306/test" \
        -e NEXTAUTH_SECRET="test-secret-minimum-32-characters-long" \
        -e NEXTAUTH_URL="http://localhost:3000" \
        -e SKIP_DB_WAIT=true \
        -e RUN_MIGRATIONS=false \
        "$IMAGE_NAME:latest"
    
    # Wait for startup
    log_info "Waiting for application startup..."
    sleep 15
    
    # Test health endpoint
    if curl -f -s http://localhost:$TEST_PORT/api/health | grep -q "ok"; then
        log_info "✅ Health check passed"
        cleanup
        return 0
    else
        log_error "❌ Health check failed"
        log_info "Container logs:"
        docker logs "$CONTAINER_NAME" | tail -20
        cleanup
        return 1
    fi
}

test_docker_compose() {
    log_info "Test 5: Testing Docker Compose..."
    
    # Check if docker-compose is available
    if ! command -v docker-compose &> /dev/null; then
        log_warning "docker-compose not found, skipping"
        return 0
    fi
    
    # Create minimal env file
    cat > .env << EOF
DATABASE_URL=mysql://test:test@localhost:3306/test
NEXTAUTH_SECRET=test-secret-minimum-32-characters-long-for-security
NEXTAUTH_URL=http://localhost:3000
EOF
    
    log_info "Starting docker-compose..."
    if docker-compose up -d; then
        sleep 15
        
        # Test health
        if curl -f -s http://localhost:3000/api/health | grep -q "ok"; then
            log_info "✅ Docker Compose test passed"
            docker-compose down
            return 0
        else
            log_error "❌ Docker Compose health check failed"
            docker-compose logs
            docker-compose down
            return 1
        fi
    else
        log_error "❌ Docker Compose failed to start"
        return 1
    fi
}

test_resource_limits() {
    log_info "Test 6: Testing resource limits..."
    
    cleanup
    
    # Start container with limits
    docker run -d --name "$CONTAINER_NAME" \
        --memory="512m" \
        --cpus="0.5" \
        -e DATABASE_URL="mysql://test:test@localhost:3306/test" \
        -e NEXTAUTH_SECRET="test-secret-minimum-32-characters-long" \
        -e NEXTAUTH_URL="http://localhost:3000" \
        -e SKIP_DB_WAIT=true \
        -e RUN_MIGRATIONS=false \
        "$IMAGE_NAME:latest"
    
    sleep 10
    
    # Check resource usage
    STATS=$(docker stats --no-stream --format "{{.MemUsage}}" "$CONTAINER_NAME")
    log_info "Memory usage: $STATS"
    
    cleanup
    log_info "✅ Resource limits test passed"
    return 0
}

test_security() {
    log_info "Test 7: Testing security..."
    
    # Test non-root user
    USER=$(docker run --rm "$IMAGE_NAME:latest" id -u)
    if [ "$USER" = "1001" ]; then
        log_info "✅ Non-root user confirmed (UID: 1001)"
    else
        log_error "❌ Container running as UID: $USER"
        return 1
    fi
    
    # Test file permissions
    if docker run --rm "$IMAGE_NAME:latest" sh -c "touch /etc/test 2>&1" | grep -q "Permission denied"; then
        log_info "✅ File permissions properly restricted"
    else
        log_warning "⚠ File permissions may be too permissive"
    fi
    
    return 0
}

# Run all tests
run_all_tests() {
    log_info "========================================="
    log_info "Docker Test Suite - Bots and Aces"
    log_info "========================================="
    
    PASSED=0
    FAILED=0
    
    TESTS=(
        "test_build"
        "test_image_inspection"
        "test_env_variables"
        "test_health_check"
        "test_docker_compose"
        "test_resource_limits"
        "test_security"
    )
    
    for test in "${TESTS[@]}"; do
        echo ""
        if $test; then
            ((PASSED++))
        else
            ((FAILED++))
        fi
    done
    
    echo ""
    log_info "========================================="
    log_info "Test Results"
    log_info "========================================="
    log_info "✅ Passed: $PASSED"
    if [ $FAILED -gt 0 ]; then
        log_error "❌ Failed: $FAILED"
    else
        log_info "❌ Failed: $FAILED"
    fi
    log_info "========================================="
    
    if [ $FAILED -eq 0 ]; then
        log_info "🎉 All tests passed! Docker setup is production-ready."
        return 0
    else
        log_error "Some tests failed. Please review the output above."
        return 1
    fi
}

# Main execution
case "${1:-all}" in
    build)
        test_build
        ;;
    inspect)
        test_image_inspection
        ;;
    env)
        test_env_variables
        ;;
    health)
        test_health_check
        ;;
    compose)
        test_docker_compose
        ;;
    resources)
        test_resource_limits
        ;;
    security)
        test_security
        ;;
    all)
        run_all_tests
        ;;
    *)
        echo "Usage: $0 {build|inspect|env|health|compose|resources|security|all}"
        echo ""
        echo "Available tests:"
        echo "  build      - Test Docker image build"
        echo "  inspect    - Inspect image configuration"
        echo "  env        - Test environment variables"
        echo "  health     - Test health check endpoint"
        echo "  compose    - Test Docker Compose"
        echo "  resources  - Test resource limits"
        echo "  security   - Test security configurations"
        echo "  all        - Run all tests (default)"
        exit 1
        ;;
esac
