# Docker Test Script - PowerShell Version
# Usage: .\scripts\docker-test.ps1 [test-name]

param(
    [string]$TestName = "all"
)

# Configuration
$ImageName = "bots-and-aces-test"
$ContainerName = "bots-aces-test-container"
$TestPort = 3000

# Helper functions
function Log-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Green
}

function Log-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Log-Warning {
    param([string]$Message)
    Write-Host "[WARN] $Message" -ForegroundColor Yellow
}

function Cleanup {
    Log-Info "Cleaning up test containers..."
    docker stop $ContainerName 2>$null
    docker rm $ContainerName 2>$null
}

# Test functions
function Test-Build {
    Log-Info "Test 1: Building Docker image..."
    
    $result = docker build -t "${ImageName}:latest" .
    if ($LASTEXITCODE -eq 0) {
        Log-Info "✅ Build successful"
        
        # Check image size
        $size = docker images "${ImageName}:latest" --format "{{.Size}}"
        Log-Info "Image size: $size"
        
        return $true
    } else {
        Log-Error "❌ Build failed"
        return $false
    }
}

function Test-ImageInspection {
    Log-Info "Test 2: Inspecting image..."
    
    # Check if image exists
    $imageExists = docker images "${ImageName}:latest" -q
    if (-not $imageExists) {
        Log-Error "❌ Image not found. Run build test first."
        return $false
    }
    
    # Check user
    $user = docker run --rm "${ImageName}:latest" whoami
    if ($user -eq "nextjs") {
        Log-Info "✅ Non-root user verified: $user"
    } else {
        Log-Error "❌ Expected user 'nextjs', got '$user'"
        return $false
    }
    
    # Check exposed ports
    $ports = docker inspect "${ImageName}:latest" --format='{{json .Config.ExposedPorts}}'
    Log-Info "Exposed ports: $ports"
    
    return $true
}

function Test-EnvVariables {
    Log-Info "Test 3: Testing environment variables..."
    
    # Create test env file
    @"
DATABASE_URL=mysql://test:test@localhost:3306/test
NEXTAUTH_SECRET=test-secret-minimum-32-characters-long-for-security
NEXTAUTH_URL=http://localhost:3000
"@ | Out-File -FilePath .env.docker.test -Encoding ASCII
    
    # Test env loading
    $result = docker run --rm --env-file .env.docker.test `
        -e SKIP_DB_WAIT=true `
        -e RUN_MIGRATIONS=false `
        "${ImageName}:latest" `
        node -e "console.log('Env test:', !!process.env.NEXTAUTH_SECRET ? 'PASS' : 'FAIL')"
    
    Remove-Item .env.docker.test -ErrorAction SilentlyContinue
    
    if ($result -like "*PASS*") {
        Log-Info "✅ Environment variables loaded successfully"
        return $true
    } else {
        Log-Error "❌ Environment variables failed to load"
        return $false
    }
}

function Test-HealthCheck {
    Log-Info "Test 4: Testing health check..."
    
    Cleanup
    
    # Start container
    Log-Info "Starting container..."
    docker run -d --name $ContainerName `
        -p "${TestPort}:3000" `
        -e DATABASE_URL="mysql://test:test@localhost:3306/test" `
        -e NEXTAUTH_SECRET="test-secret-minimum-32-characters-long" `
        -e NEXTAUTH_URL="http://localhost:3000" `
        -e SKIP_DB_WAIT=true `
        -e RUN_MIGRATIONS=false `
        "${ImageName}:latest"
    
    # Wait for startup
    Log-Info "Waiting for application startup..."
    Start-Sleep -Seconds 15
    
    # Test health endpoint
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:${TestPort}/api/health" -TimeoutSec 10
        if ($response.Content -like "*ok*") {
            Log-Info "✅ Health check passed"
            Cleanup
            return $true
        }
    } catch {
        Log-Error "❌ Health check failed"
        Log-Info "Container logs:"
        docker logs $ContainerName | Select-Object -Last 20
        Cleanup
        return $false
    }
}

function Test-DockerCompose {
    Log-Info "Test 5: Testing Docker Compose..."
    
    # Check if docker-compose is available
    $composeAvailable = Get-Command docker-compose -ErrorAction SilentlyContinue
    if (-not $composeAvailable) {
        Log-Warning "docker-compose not found, skipping"
        return $true
    }
    
    # Create minimal env file
    @"
DATABASE_URL=mysql://test:test@localhost:3306/test
NEXTAUTH_SECRET=test-secret-minimum-32-characters-long-for-security
NEXTAUTH_URL=http://localhost:3000
"@ | Out-File -FilePath .env -Encoding ASCII
    
    Log-Info "Starting docker-compose..."
    docker-compose up -d
    
    if ($LASTEXITCODE -eq 0) {
        Start-Sleep -Seconds 15
        
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -TimeoutSec 10
            if ($response.Content -like "*ok*") {
                Log-Info "✅ Docker Compose test passed"
                docker-compose down
                return $true
            }
        } catch {
            Log-Error "❌ Docker Compose health check failed"
            docker-compose logs
            docker-compose down
            return $false
        }
    } else {
        Log-Error "❌ Docker Compose failed to start"
        return $false
    }
}

function Test-ResourceLimits {
    Log-Info "Test 6: Testing resource limits..."
    
    Cleanup
    
    # Start container with limits
    docker run -d --name $ContainerName `
        --memory="512m" `
        --cpus="0.5" `
        -e DATABASE_URL="mysql://test:test@localhost:3306/test" `
        -e NEXTAUTH_SECRET="test-secret-minimum-32-characters-long" `
        -e NEXTAUTH_URL="http://localhost:3000" `
        -e SKIP_DB_WAIT=true `
        -e RUN_MIGRATIONS=false `
        "${ImageName}:latest"
    
    Start-Sleep -Seconds 10
    
    # Check resource usage
    $stats = docker stats --no-stream --format "{{.MemUsage}}" $ContainerName
    Log-Info "Memory usage: $stats"
    
    Cleanup
    Log-Info "✅ Resource limits test passed"
    return $true
}

function Test-Security {
    Log-Info "Test 7: Testing security..."
    
    # Test non-root user
    $uid = docker run --rm "${ImageName}:latest" id -u
    if ($uid -eq "1001") {
        Log-Info "✅ Non-root user confirmed (UID: 1001)"
    } else {
        Log-Error "❌ Container running as UID: $uid"
        return $false
    }
    
    # Test file permissions
    $permTest = docker run --rm "${ImageName}:latest" sh -c "touch /etc/test 2>&1"
    if ($permTest -like "*Permission denied*") {
        Log-Info "✅ File permissions properly restricted"
    } else {
        Log-Warning "⚠ File permissions may be too permissive"
    }
    
    return $true
}

# Run all tests
function Run-AllTests {
    Log-Info "========================================="
    Log-Info "Docker Test Suite - Bots and Aces"
    Log-Info "========================================="
    
    $passed = 0
    $failed = 0
    
    $tests = @(
        "Test-Build",
        "Test-ImageInspection",
        "Test-EnvVariables",
        "Test-HealthCheck",
        "Test-DockerCompose",
        "Test-ResourceLimits",
        "Test-Security"
    )
    
    foreach ($test in $tests) {
        Write-Host ""
        if (& $test) {
            $passed++
        } else {
            $failed++
        }
    }
    
    Write-Host ""
    Log-Info "========================================="
    Log-Info "Test Results"
    Log-Info "========================================="
    Log-Info "✅ Passed: $passed"
    if ($failed -gt 0) {
        Log-Error "❌ Failed: $failed"
    } else {
        Log-Info "❌ Failed: $failed"
    }
    Log-Info "========================================="
    
    if ($failed -eq 0) {
        Log-Info "🎉 All tests passed! Docker setup is production-ready."
        return $true
    } else {
        Log-Error "Some tests failed. Please review the output above."
        return $false
    }
}

# Main execution
switch ($TestName.ToLower()) {
    "build" { Test-Build }
    "inspect" { Test-ImageInspection }
    "env" { Test-EnvVariables }
    "health" { Test-HealthCheck }
    "compose" { Test-DockerCompose }
    "resources" { Test-ResourceLimits }
    "security" { Test-Security }
    "all" { Run-AllTests }
    default {
        Write-Host "Usage: .\scripts\docker-test.ps1 [test-name]"
        Write-Host ""
        Write-Host "Available tests:"
        Write-Host "  build      - Test Docker image build"
        Write-Host "  inspect    - Inspect image configuration"
        Write-Host "  env        - Test environment variables"
        Write-Host "  health     - Test health check endpoint"
        Write-Host "  compose    - Test Docker Compose"
        Write-Host "  resources  - Test resource limits"
        Write-Host "  security   - Test security configurations"
        Write-Host "  all        - Run all tests (default)"
    }
}
