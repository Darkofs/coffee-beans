param(
  [string]$Message = ""
)

$ErrorActionPreference = "Continue"
$env:COFFEE_SYNC_RUNNING = "1"

$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot

try {
  $status = git status --porcelain
  if ($status) {
    if ([string]::IsNullOrWhiteSpace($Message)) {
      $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
      $Message = "chore: auto-sync changes ($timestamp)"
    }
    git add -A
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

    git commit -m $Message
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }

  git pull --rebase --autostash origin main
  if ($LASTEXITCODE -ne 0) {
    Write-Error "git pull --rebase failed. Resolve conflicts and re-run npm run sync."
    exit $LASTEXITCODE
  }

  git push origin main
  if ($LASTEXITCODE -ne 0) {
    Write-Error "git push failed."
    exit $LASTEXITCODE
  }

  Write-Host "GitHub sync complete (origin/main up to date)."
} finally {
  Remove-Item Env:COFFEE_SYNC_RUNNING -ErrorAction SilentlyContinue
  Pop-Location
}
