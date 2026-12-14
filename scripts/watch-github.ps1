param(
  [int]$DebounceSeconds = 4
)

$repoRoot = Split-Path -Parent $PSScriptRoot
$syncScript = Join-Path $PSScriptRoot "sync-github.ps1"

Write-Host "Watching $repoRoot for changes (auto pull & push to origin/main after ${DebounceSeconds}s idle)..."
Write-Host "Press Ctrl+C to stop."

$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $repoRoot
$watcher.IncludeSubdirectories = $true
$watcher.EnableRaisingEvents = $true

$script:pending = $false
$script:lastEvent = Get-Date

$shouldIgnore = {
  param([string]$fullPath)
  if ([string]::IsNullOrWhiteSpace($fullPath)) { return $true }
  $normalized = $fullPath.Replace('/', '\')
  return (
    $normalized -match '\\\.git(\\|$)' -or
    $normalized -match '\\node_modules(\\|$)' -or
    $normalized -match '\\dist(\\|$)' -or
    $normalized -match '\\\.vite(\\|$)' -or
    $normalized -match '\.(tmp|swp|swo)$' -or
    $normalized -match '~$'
  )
}

$onChange = {
  param($sender, $e)
  if (& $shouldIgnore $e.FullPath) { return }
  $script:pending = $true
  $script:lastEvent = Get-Date
}

$handlers = @(
  Register-ObjectEvent $watcher Changed -Action $onChange
  Register-ObjectEvent $watcher Created -Action $onChange
  Register-ObjectEvent $watcher Deleted -Action $onChange
  Register-ObjectEvent $watcher Renamed -Action $onChange
)

try {
  while ($true) {
    Start-Sleep -Milliseconds 500
    if ($script:pending) {
      $elapsed = (Get-Date) - $script:lastEvent
      if ($elapsed.TotalSeconds -ge $DebounceSeconds) {
        $script:pending = $false
        Write-Host "`n[$(Get-Date -Format 'HH:mm:ss')] Changes detected -> syncing with GitHub..."
        & powershell -NoProfile -ExecutionPolicy Bypass -File $syncScript
      }
    }
  }
} finally {
  foreach ($h in $handlers) {
    Unregister-Event -SubscriptionId $h.SubscriptionId -ErrorAction SilentlyContinue
  }
  $watcher.Dispose()
}
