Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$resRoot = Join-Path $root 'android\app\src\main\res'
$playAssetsRoot = Join-Path $root 'android\play-store-assets'

$iconTransparentPath = Join-Path $root 'public\pwa-512x512.png'
$iconMaskablePath = Join-Path $root 'public\pwa-maskable-512x512.png'
$heroOgPath = Join-Path $root 'public\og\home.jpg'

if (-not (Test-Path $iconTransparentPath)) { throw "Missing $iconTransparentPath" }
if (-not (Test-Path $iconMaskablePath)) { throw "Missing $iconMaskablePath" }
if (-not (Test-Path $heroOgPath)) { throw "Missing $heroOgPath" }

New-Item -ItemType Directory -Force -Path $playAssetsRoot | Out-Null

$brandCream = [System.Drawing.Color]::FromArgb(255, 251, 249, 245) # #fbf9f5
$brandTerracotta = [System.Drawing.Color]::FromArgb(255, 168, 50, 35) # #a83223

$srcEmblem = [System.Drawing.Image]::FromFile($iconTransparentPath)
$srcMaskable = [System.Drawing.Image]::FromFile($iconMaskablePath)
$srcHero = [System.Drawing.Image]::FromFile($heroOgPath)

function New-HighQualityGraphics([System.Drawing.Bitmap]$bmp) {
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  return $g
}

function Save-CenteredPng(
  [System.Drawing.Image]$source,
  [string]$destPath,
  [int]$width,
  [int]$height,
  [double]$scaleRatio,
  [System.Drawing.Color]$bgColor,
  [string]$maskMode = 'none'
) {
  $dir = Split-Path $destPath -Parent
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  $bmp = New-Object System.Drawing.Bitmap $width, $height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = New-HighQualityGraphics $bmp

  if ($maskMode -eq 'round') {
    $g.Clear([System.Drawing.Color]::Transparent)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddEllipse(1, 1, $width - 2, $height - 2)
    $g.SetClip($path)
    $g.FillRectangle((New-Object System.Drawing.SolidBrush $bgColor), 0, 0, $width, $height)
    $path.Dispose()
  } elseif ($maskMode -eq 'squircle') {
    $g.Clear([System.Drawing.Color]::Transparent)
    $r = [Math]::Max(6, [int]($width * 0.22))
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $path.AddArc(1, 1, $d, $d, 180, 90)
    $path.AddArc($width - $d - 1, 1, $d, $d, 270, 90)
    $path.AddArc($width - $d - 1, $height - $d - 1, $d, $d, 0, 90)
    $path.AddArc(1, $height - $d - 1, $d, $d, 90, 90)
    $path.CloseFigure()
    $g.SetClip($path)
    $g.FillRectangle((New-Object System.Drawing.SolidBrush $bgColor), 0, 0, $width, $height)
    $path.Dispose()
  } else {
    $g.Clear($bgColor)
  }

  $minDim = [Math]::Min($width, $height)
  $drawSize = [int]($minDim * $scaleRatio)
  $dx = [int](($width - $drawSize) / 2)
  $dy = [int](($height - $drawSize) / 2)
  $g.DrawImage($source, $dx, $dy, $drawSize, $drawSize)
  $g.ResetClip()

  if ($maskMode -eq 'round') {
    $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(40, 168, 50, 35)), ([Math]::Max(1.0, $width * 0.015))
    $g.DrawEllipse($pen, 1, 1, $width - 2, $height - 2)
    $pen.Dispose()
  }

  $g.Dispose()
  $bmp.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}

function Save-CoverPng(
  [System.Drawing.Image]$source,
  [string]$destPath,
  [int]$width,
  [int]$height
) {
  $dir = Split-Path $destPath -Parent
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  $bmp = New-Object System.Drawing.Bitmap $width, $height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = New-HighQualityGraphics $bmp
  $g.Clear($brandCream)

  $scale = [Math]::Max($width / $source.Width, $height / $source.Height)
  $drawW = $source.Width * $scale
  $drawH = $source.Height * $scale
  $dx = ($width - $drawW) / 2.0
  $dy = ($height - $drawH) / 2.0
  $g.DrawImage($source, [float]$dx, [float]$dy, [float]$drawW, [float]$drawH)
  $g.Dispose()
  $bmp.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}

# 1. Launcher + Adaptive Icons (mdpi -> xxxhdpi)
$densities = @(
  @{ name = 'mdpi';    legacy = 48;  adaptive = 108 },
  @{ name = 'hdpi';    legacy = 72;  adaptive = 162 },
  @{ name = 'xhdpi';   legacy = 96;  adaptive = 216 },
  @{ name = 'xxhdpi';  legacy = 144; adaptive = 324 },
  @{ name = 'xxxhdpi'; legacy = 192; adaptive = 432 }
)

foreach ($d in $densities) {
  $dir = Join-Path $resRoot "mipmap-$($d.name)"
  Save-CenteredPng $srcEmblem (Join-Path $dir 'ic_launcher.png') $d.legacy $d.legacy 0.72 $brandCream 'squircle'
  Save-CenteredPng $srcEmblem (Join-Path $dir 'ic_launcher_round.png') $d.legacy $d.legacy 0.70 $brandCream 'round'
  # Adaptive foreground stays comfortably inside Android 66% safe circle
  Save-CenteredPng $srcEmblem (Join-Path $dir 'ic_launcher_foreground.png') $d.adaptive $d.adaptive 0.56 ([System.Drawing.Color]::Transparent) 'none'
}

# Remove Capacitor default Android-robot drawable-v24 foreground so adaptive mipmap icons are authoritative
$robotFg = Join-Path $resRoot 'drawable-v24\ic_launcher_foreground.xml'
if (Test-Path $robotFg) {
  Remove-Item $robotFg -Force
}

# 2. Branded Splash Screens (base + portrait + landscape densities)
Save-CenteredPng $srcEmblem (Join-Path $resRoot 'drawable\splash.png') 1080 1920 0.34 $brandCream 'none'

$splashSizes = @(
  @{ folder = 'drawable-port-mdpi';    w = 320;  h = 480 },
  @{ folder = 'drawable-port-hdpi';    w = 480;  h = 800 },
  @{ folder = 'drawable-port-xhdpi';   w = 720;  h = 1280 },
  @{ folder = 'drawable-port-xxhdpi';  w = 960;  h = 1600 },
  @{ folder = 'drawable-port-xxxhdpi'; w = 1280; h = 1920 },
  @{ folder = 'drawable-land-mdpi';    w = 480;  h = 320 },
  @{ folder = 'drawable-land-hdpi';    w = 800;  h = 480 },
  @{ folder = 'drawable-land-xhdpi';   w = 1280; h = 720 },
  @{ folder = 'drawable-land-xxhdpi';  w = 1600; h = 960 },
  @{ folder = 'drawable-land-xxxhdpi'; w = 1920; h = 1280 }
)

foreach ($s in $splashSizes) {
  Save-CenteredPng $srcEmblem (Join-Path $resRoot "$($s.folder)\splash.png") $s.w $s.h 0.34 $brandCream 'none'
}

# 3. Play Console Store Listing Graphics
Save-CenteredPng $srcEmblem (Join-Path $playAssetsRoot 'play-store-icon-512x512.png') 512 512 0.72 $brandCream 'none'
Save-CoverPng $srcHero (Join-Path $playAssetsRoot 'feature-graphic-1024x500.png') 1024 500

$srcEmblem.Dispose()
$srcMaskable.Dispose()
$srcHero.Dispose()

Write-Host "Generated Android launcher icons, splash screens, and Play Store assets cleanly."
