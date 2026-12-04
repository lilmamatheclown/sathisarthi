param(
  [Parameter(Mandatory = $true, Position = 0, ValueFromRemainingArguments = $true)]
  [string[]]$Tasks
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$androidDir = Join-Path $root 'android'

# 1. Resolve JAVA_HOME automatically (required by Gradle 9.8.2)
function Resolve-JavaHome {
  if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME 'bin\java.exe'))) {
    return $env:JAVA_HOME
  }
  $candidates = @()
  $candidates += Get-ChildItem -Path 'C:\Program Files\Eclipse Adoptium' -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName }
  $candidates += Get-ChildItem -Path 'C:\Program Files\Java' -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName }
  $candidates += @(
    'C:\Program Files\Android\Android Studio\jbr',
    'C:\Program Files\Microsoft\jdk-21'
  )
  foreach ($dir in $candidates) {
    if ($dir -and (Test-Path (Join-Path $dir 'bin\java.exe'))) {
      return $dir
    }
  }
  $inPath = Get-Command java -ErrorAction SilentlyContinue
  if ($inPath -and $inPath.Source) {
    return (Split-Path (Split-Path $inPath.Source -Parent) -Parent)
  }
  throw 'Java JDK 21 was not found. Install Eclipse Adoptium JDK 21 or Android Studio.'
}

# 2. Resolve ANDROID_HOME automatically & ensure android/local.properties exists
function Resolve-AndroidSdk {
  $candidates = @(
    $env:ANDROID_HOME,
    $env:ANDROID_SDK_ROOT,
    'C:\Android\sdk',
    (Join-Path $env:LOCALAPPDATA 'Android\Sdk')
  )
  foreach ($dir in $candidates) {
    if ($dir -and (Test-Path $dir)) {
      return $dir
    }
  }
  throw 'Android SDK was not found. Install Android SDK (e.g. C:\Android\sdk) or set ANDROID_HOME.'
}

$javaHome = Resolve-JavaHome
$androidSdk = Resolve-AndroidSdk

$env:JAVA_HOME = $javaHome
$env:ANDROID_HOME = $androidSdk
$env:ANDROID_SDK_ROOT = $androidSdk
$env:PATH = "$(Join-Path $javaHome 'bin');$(Join-Path $androidSdk 'platform-tools');$env:PATH"

$localPropsPath = Join-Path $androidDir 'local.properties'
$escapedSdk = $androidSdk.Replace('\', '\\')
Set-Content -Path $localPropsPath -Value "sdk.dir=$escapedSdk" -Encoding ASCII

Write-Host "Using JAVA_HOME=$javaHome"
Write-Host "Using ANDROID_HOME=$androidSdk"
Write-Host "Running Gradle tasks: $($Tasks -join ' ')"

Push-Location $androidDir
try {
  & (Join-Path $androidDir 'gradlew.bat') @Tasks --no-daemon
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
} finally {
  Pop-Location
}

Write-Host ""
Write-Host "Generated Android build artifacts:"
$outputsDir = Join-Path $androidDir 'app\build\outputs'
if (Test-Path $outputsDir) {
  Get-ChildItem -Path $outputsDir -Recurse -Include *.apk,*.aab | ForEach-Object {
    $mb = [Math]::Round($_.Length / 1MB, 2)
    Write-Host " - $($_.FullName) ($mb MB)"
  }
}
