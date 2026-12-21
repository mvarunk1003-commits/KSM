<#
.SYNOPSIS
    Deploy KSM Temple Management (Frontend + Backend + PostgreSQL + pgAdmin) to AWS EC2 using a Private PEM Key from Windows PowerShell.
.PARAMETER PemKeyPath
    Path to your AWS private key (e.g., C:\keys\ksm-mumbai.pem)
.PARAMETER Ec2Host
    Public IPv4 or DNS of your AWS EC2 instance in ap-south-1
.PARAMETER SshUser
    SSH user (default: ec2-user)
.PARAMETER RunMigration
    Optional switch to upload backend/data/*.json and run migrate-to-pg.js (off by default to avoid overwriting live AWS DB records)
.PARAMETER SkipBuild
    Optional switch to reuse an existing frontend/build folder instead of rebuilding
.EXAMPLE
    .\scripts\deploy-ec2.ps1 -PemKeyPath "C:\keys\ksm-key.pem" -Ec2Host "15.206.128.103"
#>

param (
    [Parameter(Mandatory = $true)]
    [string]$PemKeyPath,

    [Parameter(Mandatory = $true)]
    [string]$Ec2Host,

    [Parameter(Mandatory = $false)]
    [string]$SshUser = "ec2-user",

    [switch]$RunMigration,
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

Write-Host "=====================================================================" -ForegroundColor Yellow
Write-Host "   Deploying KSM Stack to AWS EC2 (ap-south-1 Mumbai)" -ForegroundColor Cyan
Write-Host "   Host: $Ec2Host ($SshUser)" -ForegroundColor White
Write-Host "   PEM Key: $PemKeyPath" -ForegroundColor White
Write-Host "=====================================================================" -ForegroundColor Yellow

if (-not (Test-Path $PemKeyPath)) {
    Write-Error "Private PEM key not found at: $PemKeyPath"
    exit 1
}

$RepoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $RepoRoot
try {
    if (-not $SkipBuild) {
        Write-Host "`nBuilding React frontend production bundle..." -ForegroundColor Cyan
        Push-Location (Join-Path $RepoRoot "frontend")
        try {
            cmd /c npm run build
            if ($LASTEXITCODE -ne 0) {
                throw "Frontend build failed with exit code $LASTEXITCODE"
            }
        } finally {
            Pop-Location
        }
    } elseif (-not (Test-Path (Join-Path $RepoRoot "frontend/build"))) {
        throw "frontend/build does not exist. Re-run without -SkipBuild."
    }

    $RemotePath = "/home/$SshUser/ksm-app"
    $RemoteTarget = "${SshUser}@${Ec2Host}"
    $SshOpts = @("-i", $PemKeyPath, "-o", "StrictHostKeyChecking=no")

    Write-Host "`nCreating remote application directories..." -ForegroundColor Yellow
    & ssh @SshOpts $RemoteTarget "mkdir -p $RemotePath/backend/db $RemotePath/backend/scripts $RemotePath/backend/data $RemotePath/frontend/public $RemotePath/pgadmin"
    if ($LASTEXITCODE -ne 0) { throw "SSH mkdir failed" }

    Write-Host "`nUploading Docker and database configurations..." -ForegroundColor Yellow
    & scp @SshOpts docker-compose.yml "${RemoteTarget}:${RemotePath}/docker-compose.yml"
    & scp @SshOpts backend/db/schema.sql "${RemoteTarget}:${RemotePath}/backend/db/schema.sql"
    & scp @SshOpts pgadmin/servers.json "${RemoteTarget}:${RemotePath}/pgadmin/servers.json"

    Write-Host "`nUploading backend application files..." -ForegroundColor Yellow
    & scp @SshOpts -r backend/package.json backend/package-lock.json backend/server.js backend/Dockerfile backend/.dockerignore backend/config backend/routes backend/services backend/scripts "${RemoteTarget}:${RemotePath}/backend/"

    Write-Host "`nUploading frontend production bundle and Nginx config..." -ForegroundColor Yellow
    & scp @SshOpts -r frontend/Dockerfile frontend/nginx.conf frontend/.dockerignore frontend/build "${RemoteTarget}:${RemotePath}/frontend/"
    if (Test-Path "frontend/public/assets") {
        & scp @SshOpts -r frontend/public/assets "${RemoteTarget}:${RemotePath}/frontend/public/"
    }

    if ($RunMigration) {
        Write-Host "`nUploading local JSON seed data..." -ForegroundColor Yellow
        & scp @SshOpts -r backend/data/* "${RemoteTarget}:${RemotePath}/backend/data/"
    }

    Write-Host "`nStarting Docker containers on AWS EC2..." -ForegroundColor Cyan
    & ssh @SshOpts $RemoteTarget "cd $RemotePath && docker compose up -d --build && sleep 8"
    if ($LASTEXITCODE -ne 0) { throw "Docker Compose startup failed" }

    if ($RunMigration) {
        Write-Host "`nRunning PostgreSQL database migration..." -ForegroundColor Green
        & ssh @SshOpts $RemoteTarget "cd $RemotePath && docker exec ksm-backend node scripts/migrate-to-pg.js"
    }

    Write-Host "`nVerifying health endpoint..." -ForegroundColor Cyan
    & ssh @SshOpts $RemoteTarget "curl -sf http://localhost/api/health || curl -sf http://localhost:5000/api/health"

    Write-Host "`n=====================================================================" -ForegroundColor Green
    Write-Host "DEPLOYMENT COMPLETE!" -ForegroundColor Green
    Write-Host "Frontend URL:     http://${Ec2Host}/" -ForegroundColor Cyan
    Write-Host "Backend API URL:  http://${Ec2Host}/api" -ForegroundColor Cyan
    Write-Host "Health Endpoint:  http://${Ec2Host}/api/health" -ForegroundColor Cyan
    Write-Host "=====================================================================" -ForegroundColor Green
} finally {
    Pop-Location
}
