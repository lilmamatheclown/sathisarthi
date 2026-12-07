Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$ogDir = Join-Path $root 'public\og'
$compOgDir = Join-Path $ogDir 'companions'
$imgDir = Join-Path $root 'public\assets\images'
$emblemPath = Join-Path $root 'public\pwa-512x512.png'

New-Item -ItemType Directory -Force -Path $ogDir | Out-Null
New-Item -ItemType Directory -Force -Path $compOgDir | Out-Null

if (-not (Test-Path $emblemPath)) {
  throw "Missing emblem PNG at $emblemPath"
}

$emblem = [System.Drawing.Image]::FromFile($emblemPath)

function New-RoundRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  if ($d -gt $w) { $d = $w }
  if ($d -gt $h) { $d = $h }
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-CoverRoundedImage(
  [System.Drawing.Graphics]$g,
  [string]$imgPath,
  [float]$x,
  [float]$y,
  [float]$w,
  [float]$h,
  [float]$radius,
  [System.Drawing.Color]$borderColor,
  [float]$borderWidth = 4.0,
  [double]$biasY = 0.34
) {
  if (-not (Test-Path $imgPath)) {
    throw "Missing OG image asset: $imgPath"
  }
  $src = [System.Drawing.Image]::FromFile($imgPath)
  try {
    $scale = [Math]::Max($w / $src.Width, $h / $src.Height)
    $drawW = $src.Width * $scale
    $drawH = $src.Height * $scale
    $dx = $x + ($w - $drawW) / 2.0
    $dy = $y + ($h - $drawH) * $biasY

    $path = New-RoundRectPath $x $y $w $h $radius
    $state = $g.Save()
    $g.SetClip($path)
    $g.DrawImage($src, [float]$dx, [float]$dy, [float]$drawW, [float]$drawH)
    $g.Restore($state)

    $pen = New-Object System.Drawing.Pen $borderColor, $borderWidth
    $g.DrawPath($pen, $path)
    $pen.Dispose()
    $path.Dispose()
  } finally {
    $src.Dispose()
  }
}

function Draw-Pill(
  [System.Drawing.Graphics]$g,
  [string]$text,
  [float]$x,
  [float]$y,
  [System.Drawing.Font]$font,
  [System.Drawing.Color]$bgColor,
  [System.Drawing.Color]$borderColor,
  [System.Drawing.Color]$textColor,
  [float]$padX = 18.0,
  [float]$padY = 10.0
) {
  $size = $g.MeasureString($text, $font)
  $pw = [Math]::Ceiling($size.Width) + ($padX * 2)
  $ph = [Math]::Ceiling($size.Height) + ($padY * 2)
  $path = New-RoundRectPath $x $y $pw $ph ($ph / 2.0)

  $bgBrush = New-Object System.Drawing.SolidBrush $bgColor
  $g.FillPath($bgBrush, $path)
  $bgBrush.Dispose()

  $pen = New-Object System.Drawing.Pen $borderColor, 1.5
  $g.DrawPath($pen, $path)
  $pen.Dispose()

  $txtBrush = New-Object System.Drawing.SolidBrush $textColor
  $g.DrawString($text, $font, $txtBrush, [float]($x + $padX), [float]($y + $padY - 1))
  $txtBrush.Dispose()
  $path.Dispose()
  return [float]$pw
}

function Draw-RainbowBars([System.Drawing.Graphics]$g, [int]$width, [int]$height, [int]$barH) {
  $colors = @(
    [System.Drawing.Color]::FromArgb(255, 228, 3, 3),
    [System.Drawing.Color]::FromArgb(255, 255, 140, 0),
    [System.Drawing.Color]::FromArgb(255, 255, 237, 0),
    [System.Drawing.Color]::FromArgb(255, 0, 128, 38),
    [System.Drawing.Color]::FromArgb(255, 36, 64, 142),
    [System.Drawing.Color]::FromArgb(255, 115, 41, 130)
  )
  $segW = [float]($width / $colors.Count)
  for ($i = 0; $i -lt $colors.Count; $i++) {
    $b = New-Object System.Drawing.SolidBrush $colors[$i]
    $g.FillRectangle($b, [float]($i * $segW), 0.0, [float]($segW + 1), [float]$barH)
    $g.FillRectangle($b, [float]($i * $segW), [float]($height - $barH), [float]($segW + 1), [float]$barH)
    $b.Dispose()
  }
}

function Save-JpegHighQuality([System.Drawing.Bitmap]$bmp, [string]$destPath) {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
  $encParams = New-Object System.Drawing.Imaging.EncoderParameters 1
  $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]92)
  $bmp.Save($destPath, $codec, $encParams)
  $encParams.Dispose()
}

function New-OgCanvas([bool]$isDark, [System.Drawing.Color]$topBarColor) {
  $w = 1200
  $h = 630
  $bmp = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  if ($isDark) {
    $g.Clear([System.Drawing.Color]::FromArgb(255, 24, 20, 36)) # #181424
    $blobBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 34, 29, 52))
    $g.FillEllipse($blobBrush, 720, -140, 680, 680)
    $blobBrush.Dispose()
    Draw-RainbowBars $g $w $h 9
  } else {
    $g.Clear([System.Drawing.Color]::FromArgb(255, 250, 247, 242)) # #FAF7F2
    $blobBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 241, 234, 226))
    $g.FillEllipse($blobBrush, 740, -110, 680, 840)
    $blobBrush.Dispose()
    $barBrush = New-Object System.Drawing.SolidBrush $topBarColor
    $g.FillRectangle($barBrush, 0, 0, $w, 9)
    $barBrush.Dispose()
  }

  # Header Brand Lockup
  $g.DrawImage($emblem, 62, 54, 46, 46)
  $brandFont = New-Object System.Drawing.Font('Segoe UI', 20, [System.Drawing.FontStyle]::Bold)
  $tagFont = New-Object System.Drawing.Font('Segoe UI', 12, [System.Drawing.FontStyle]::Bold)
  $brandColor = if ($isDark) { [System.Drawing.Color]::White } else { [System.Drawing.Color]::FromArgb(255, 28, 25, 23) }
  $tagColor = if ($isDark) { [System.Drawing.Color]::FromArgb(255, 250, 204, 21) } else { $topBarColor }

  $bb = New-Object System.Drawing.SolidBrush $brandColor
  $tb = New-Object System.Drawing.SolidBrush $tagColor
  $g.DrawString('Yaarova', $brandFont, $bb, 120, 50)
  $g.DrawString('APNI VIBE. APNE LOG.', $tagFont, $tb, 121, 82)
  $bb.Dispose()
  $tb.Dispose()
  $brandFont.Dispose()
  $tagFont.Dispose()

  return @{ bmp = $bmp; g = $g }
}

function Render-RouteBanner(
  [string]$destPath,
  [bool]$isDark,
  [System.Drawing.Color]$accentColor,
  [string]$badgeText,
  [string]$headline,
  [string]$summary,
  [array]$pills,
  [string]$footerUrl,
  [string]$layoutMode,
  [array]$images
) {
  $canvas = New-OgCanvas $isDark $accentColor
  $bmp = $canvas.bmp
  $g = $canvas.g

  $badgeFont = New-Object System.Drawing.Font('Segoe UI', 12.5, [System.Drawing.FontStyle]::Bold)
  $headFont = New-Object System.Drawing.Font('Georgia', 34, [System.Drawing.FontStyle]::Bold)
  $bodyFont = New-Object System.Drawing.Font('Segoe UI', 15.5, [System.Drawing.FontStyle]::Regular)
  $pillFont = New-Object System.Drawing.Font('Segoe UI', 12.5, [System.Drawing.FontStyle]::Bold)
  $footFont = New-Object System.Drawing.Font('Consolas', 13, [System.Drawing.FontStyle]::Regular)

  $contentTop = 148
  if ($badgeText) {
    $badgeBg = if ($isDark) { [System.Drawing.Color]::FromArgb(255, 38, 28, 62) } else { [System.Drawing.Color]::FromArgb(255, 255, 252, 248) }
    $null = Draw-Pill $g $badgeText 62 $contentTop $badgeFont $badgeBg $accentColor $accentColor 16 7
    $contentTop = 204
  }

  $headRect = New-Object System.Drawing.RectangleF 62, $contentTop, 590, 145
  $headColor = if ($isDark) { [System.Drawing.Color]::White } else { [System.Drawing.Color]::FromArgb(255, 28, 25, 23) }
  $hb = New-Object System.Drawing.SolidBrush $headColor
  $g.DrawString($headline, $headFont, $hb, $headRect)
  $hb.Dispose()

  $measuredHead = $g.MeasureString($headline, $headFont, 590)
  $summaryTop = $contentTop + [Math]::Min(138, [Math]::Ceiling($measuredHead.Height)) + 16
  $sumRect = New-Object System.Drawing.RectangleF 62, $summaryTop, 585, 118
  $sumColor = if ($isDark) { [System.Drawing.Color]::FromArgb(255, 212, 208, 230) } else { [System.Drawing.Color]::FromArgb(255, 78, 72, 68) }
  $sb = New-Object System.Drawing.SolidBrush $sumColor
  $g.DrawString($summary, $bodyFont, $sb, $sumRect)
  $sb.Dispose()

  $px = 62.0
  $py = 468.0
  foreach ($p in $pills) {
    $pBg = if ($isDark) { [System.Drawing.Color]::FromArgb(255, 36, 30, 58) } else { $p.bg }
    $pBd = if ($isDark) { [System.Drawing.Color]::FromArgb(255, 139, 92, 246) } else { $p.bd }
    $pFg = if ($isDark) { [System.Drawing.Color]::FromArgb(255, 253, 224, 71) } else { $p.fg }
    $pw = Draw-Pill $g $p.text $px $py $pillFont $pBg $pBd $pFg 16 9
    $px += $pw + 12
  }

  $footColor = if ($isDark) { [System.Drawing.Color]::FromArgb(255, 196, 181, 253) } else { [System.Drawing.Color]::FromArgb(255, 95, 89, 85) }
  $fb = New-Object System.Drawing.SolidBrush $footColor
  $g.DrawString($footerUrl, $footFont, $fb, 64, 548)
  $fb.Dispose()

  $frameBorder = if ($isDark) { [System.Drawing.Color]::FromArgb(255, 233, 213, 255) } else { [System.Drawing.Color]::White }

  if ($layoutMode -eq 'home-collage') {
    Draw-CoverRoundedImage $g $images[0] 692 60 442 308 24 $frameBorder 4.5 0.45
    Draw-CoverRoundedImage $g $images[1] 692 386 138 180 18 $frameBorder 3.5 0.25
    Draw-CoverRoundedImage $g $images[2] 844 386 138 180 18 $frameBorder 3.5 0.25
    Draw-CoverRoundedImage $g $images[3] 996 386 138 180 18 $frameBorder 3.5 0.25
  } elseif ($layoutMode -eq 'grid-4') {
    Draw-CoverRoundedImage $g $images[0] 694 60 214 242 22 $frameBorder 4.0 0.28
    Draw-CoverRoundedImage $g $images[1] 926 60 214 242 22 $frameBorder 4.0 0.28
    Draw-CoverRoundedImage $g $images[2] 694 322 214 242 22 $frameBorder 4.0 0.28
    Draw-CoverRoundedImage $g $images[3] 926 322 214 242 22 $frameBorder 4.0 0.28
  } elseif ($layoutMode -eq 'lgbtq-3') {
    Draw-CoverRoundedImage $g $images[0] 706 70 206 232 22 $frameBorder 3.5 0.28
    Draw-CoverRoundedImage $g $images[1] 932 70 206 232 22 $frameBorder 3.5 0.28
    Draw-CoverRoundedImage $g $images[2] 818 320 208 240 22 $frameBorder 3.5 0.28
  } else {
    Draw-CoverRoundedImage $g $images[0] 698 60 440 496 28 $frameBorder 4.5 0.40
  }

  $badgeFont.Dispose()
  $headFont.Dispose()
  $bodyFont.Dispose()
  $pillFont.Dispose()
  $footFont.Dispose()

  Save-JpegHighQuality $bmp $destPath
  $g.Dispose()
  $bmp.Dispose()
}

function Render-CompanionCard(
  [string]$destPath,
  [string]$name,
  [int]$age,
  [string]$city,
  [string]$tagline,
  [int]$rate,
  [string]$avatarPath,
  [bool]$isLgbtq
) {
  $accent = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 192, 132, 252) } else { [System.Drawing.Color]::FromArgb(255, 168, 50, 35) }
  $canvas = New-OgCanvas $isLgbtq $accent
  $bmp = $canvas.bmp
  $g = $canvas.g

  $badgeFont = New-Object System.Drawing.Font('Segoe UI', 12, [System.Drawing.FontStyle]::Bold)
  $nameFont = New-Object System.Drawing.Font('Georgia', 36, [System.Drawing.FontStyle]::Bold)
  $tagFont = New-Object System.Drawing.Font('Segoe UI', 18, [System.Drawing.FontStyle]::Bold)
  $bodyFont = New-Object System.Drawing.Font('Segoe UI', 15, [System.Drawing.FontStyle]::Regular)
  $pillFont = New-Object System.Drawing.Font('Segoe UI', 12.5, [System.Drawing.FontStyle]::Bold)
  $footFont = New-Object System.Drawing.Font('Consolas', 13, [System.Drawing.FontStyle]::Regular)

  $badgeText = if ($isLgbtq) { "LGBTQ+ SAFE CIRCLE - $($city.ToUpper())" } else { "VERIFIED HOST - $($city.ToUpper())" }
  $badgeBg = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 42, 30, 68) } else { [System.Drawing.Color]::FromArgb(255, 232, 248, 245) }
  $badgeBd = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 167, 139, 250) } else { [System.Drawing.Color]::FromArgb(255, 110, 210, 195) }
  $badgeFg = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 233, 213, 255) } else { [System.Drawing.Color]::FromArgb(255, 11, 95, 82) }
  $null = Draw-Pill $g $badgeText 62 150 $badgeFont $badgeBg $badgeBd $badgeFg 16 7

  $nameColor = if ($isLgbtq) { [System.Drawing.Color]::White } else { [System.Drawing.Color]::FromArgb(255, 28, 25, 23) }
  $nb = New-Object System.Drawing.SolidBrush $nameColor
  $g.DrawString("$name, $age", $nameFont, $nb, 60, 212)
  $nb.Dispose()

  $tagColor = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 250, 204, 21) } else { [System.Drawing.Color]::FromArgb(255, 168, 50, 35) }
  $tagRect = New-Object System.Drawing.RectangleF 62, 276, 560, 74
  $tb = New-Object System.Drawing.SolidBrush $tagColor
  $g.DrawString($tagline, $tagFont, $tb, $tagRect)
  $tb.Dispose()

  $tMeas = $g.MeasureString($tagline, $tagFont, 560)
  $descY = 276 + [Math]::Min(74, [Math]::Ceiling($tMeas.Height)) + 14
  $descText = '18+ KYC checked · 100% strictly platonic public-venue meetups with OTP verification.'
  $descRect = New-Object System.Drawing.RectangleF 62, $descY, 560, 72
  $descColor = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 214, 211, 232) } else { [System.Drawing.Color]::FromArgb(255, 78, 72, 68) }
  $db = New-Object System.Drawing.SolidBrush $descColor
  $g.DrawString($descText, $bodyFont, $db, $descRect)
  $db.Dispose()

  $p1Bg = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 45, 32, 68) } else { [System.Drawing.Color]::FromArgb(255, 253, 236, 232) }
  $p1Bd = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 167, 139, 250) } else { [System.Drawing.Color]::FromArgb(255, 240, 184, 175) }
  $p1Fg = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 253, 224, 71) } else { [System.Drawing.Color]::FromArgb(255, 168, 50, 35) }
  $pw1 = Draw-Pill $g "₹$rate/hr" 62 468 $pillFont $p1Bg $p1Bd $p1Fg 16 9

  $p2Bg = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 36, 30, 58) } else { [System.Drawing.Color]::FromArgb(255, 255, 255, 255) }
  $p2Bd = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 139, 92, 246) } else { [System.Drawing.Color]::FromArgb(255, 214, 206, 198) }
  $p2Fg = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 233, 213, 255) } else { [System.Drawing.Color]::FromArgb(255, 28, 25, 23) }
  $null = Draw-Pill $g 'Public Venues Only' (62 + $pw1 + 12) 468 $pillFont $p2Bg $p2Bd $p2Fg 16 9

  $footColor = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 196, 181, 253) } else { [System.Drawing.Color]::FromArgb(255, 95, 89, 85) }
  $fb = New-Object System.Drawing.SolidBrush $footColor
  $g.DrawString("yaarova.vercel.app · $city", $footFont, $fb, 64, 548)
  $fb.Dispose()

  $frameBorder = if ($isLgbtq) { [System.Drawing.Color]::FromArgb(255, 233, 213, 255) } else { [System.Drawing.Color]::White }
  Draw-CoverRoundedImage $g $avatarPath 694 58 444 498 28 $frameBorder 4.5 0.25

  $badgeFont.Dispose()
  $nameFont.Dispose()
  $tagFont.Dispose()
  $bodyFont.Dispose()
  $pillFont.Dispose()
  $footFont.Dispose()

  Save-JpegHighQuality $bmp $destPath
  $g.Dispose()
  $bmp.Dispose()
}

# Colors
$cTerracotta = [System.Drawing.Color]::FromArgb(255, 168, 50, 35)
$cTeal       = [System.Drawing.Color]::FromArgb(255, 11, 95, 82)
$cAmber      = [System.Drawing.Color]::FromArgb(255, 168, 86, 18)
$cIndigo     = [System.Drawing.Color]::FromArgb(255, 30, 58, 138)
$cSlate      = [System.Drawing.Color]::FromArgb(255, 51, 65, 85)

$pillCreamBg = [System.Drawing.Color]::FromArgb(255, 255, 255, 255)
$pillWarmBd  = [System.Drawing.Color]::FromArgb(255, 214, 206, 198)
$pillDarkFg  = [System.Drawing.Color]::FromArgb(255, 28, 25, 23)

# 1. Home OG (+ public/og-image.jpg)
Render-RouteBanner `
  (Join-Path $ogDir 'home.jpg') `
  $false $cTerracotta $null `
  "Verified Platonic`nHangouts Across India" `
  "Book 18+ KYC-verified companions for coffee, cinema, city walks & weddings across 50 Indian cities." `
  @(
    @{ text = '18+ KYC'; bg = [System.Drawing.Color]::FromArgb(255, 253, 236, 232); bd = [System.Drawing.Color]::FromArgb(255, 240, 184, 175); fg = $cTerracotta },
    @{ text = 'Public Cafes'; bg = [System.Drawing.Color]::FromArgb(255, 232, 248, 245); bd = [System.Drawing.Color]::FromArgb(255, 110, 210, 195); fg = $cTeal },
    @{ text = 'LGBTQ+ Safe'; bg = [System.Drawing.Color]::FromArgb(255, 243, 238, 255); bd = [System.Drawing.Color]::FromArgb(255, 196, 181, 253); fg = [System.Drawing.Color]::FromArgb(255, 91, 33, 182) }
  ) `
  'yaarova.vercel.app · 50 Cities · ₹500-2,500/hr' `
  'home-collage' `
  @(
    (Join-Path $imgDir 'hero_hangout_cafe.jpg'),
    (Join-Path $imgDir 'aanya_jaipur_portrait.jpg'),
    (Join-Path $imgDir 'rohan_delhi_portrait.jpg'),
    (Join-Path $imgDir 'riya_mumbai_lgbtq_portrait.jpg')
  )

Copy-Item (Join-Path $ogDir 'home.jpg') (Join-Path $root 'public\og-image.jpg') -Force

# 2. Companions Directory
Render-RouteBanner `
  (Join-Path $ogDir 'companions.jpg') `
  $false $cTerracotta $null `
  "Explore Verified`nSocial Companions" `
  "50 Indian cities & 40 languages. Filter by Girlfriend, Boyfriend, LGBTQ+ Safe Circle & activities." `
  @(
    @{ text = 'Instant Discovery'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = '50 Cities'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = '₹500 - ₹2,500/hr'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg }
  ) `
  'yaarova.vercel.app/companions' `
  'grid-4' `
  @(
    (Join-Path $imgDir 'aanya_jaipur_portrait.jpg'),
    (Join-Path $imgDir 'aarav_jaipur_portrait.jpg'),
    (Join-Path $imgDir 'meera_bengaluru_portrait.jpg'),
    (Join-Path $imgDir 'ananya_mumbai_portrait.jpg')
  )

# 3. LGBTQ+ Safe Circle
Render-RouteBanner `
  (Join-Path $ogDir 'lgbtq.jpg') `
  $true ([System.Drawing.Color]::FromArgb(255, 233, 213, 255)) $null `
  "LGBTQ+ Safe Circle`nIndia" `
  "Judgement-free Gay, Lesbian, Queer, Non-Binary & Ally companions for public cafes, Pride & cultural meetups." `
  @(
    @{ text = 'Zero Outing Policy'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'Pronoun Friendly'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'Public Venues Only'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg }
  ) `
  'yaarova.vercel.app/lgbtq · 18+ Verified Safe Circle' `
  'lgbtq-3' `
  @(
    (Join-Path $imgDir 'dev_bengaluru_lgbtq_portrait.jpg'),
    (Join-Path $imgDir 'riya_mumbai_lgbtq_portrait.jpg'),
    (Join-Path $imgDir 'zoya_delhi_lgbtq_portrait.jpg')
  )

# 4. Pricing
Render-RouteBanner `
  (Join-Path $ogDir 'pricing.jpg') `
  $false $cAmber 'TRANSPARENT INR PRICING' `
  "Clear Hourly Rates &`nMemberships" `
  "Compare Customer & Host memberships, GST breakdown, UPI/Razorpay checkout & cancellation rules." `
  @(
    @{ text = 'No Hidden Fees'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'Clear Cancellation'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'UPI & Razorpay'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg }
  ) `
  'yaarova.vercel.app/pricing' `
  'single' `
  @((Join-Path $imgDir 'pricing_plusone_scene.jpg'))

# 5. Safety
Render-RouteBanner `
  (Join-Path $ogDir 'safety.jpg') `
  $false $cTeal 'SAFETY & TRUST PROTOCOL' `
  "Public Venues, KYC &`nRedressal" `
  "18+ age affirmation, moderated chat with phone masking, live SOS check-in & Grievance Officer contact." `
  @(
    @{ text = '18+ Mandatory'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'OTP Start Pin'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'DPDP Compliant'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg }
  ) `
  'yaarova.vercel.app/safety' `
  'single' `
  @((Join-Path $imgDir 'venue_palladio_jaipur.jpg'))

# 6. Venues
Render-RouteBanner `
  (Join-Path $ogDir 'venues.jpg') `
  $false $cTeal 'VERIFIED PUBLIC PLACES' `
  "Safe Public Venues`nDirectory" `
  "Curated open-seating cafes, bookstores, cinemas & malls across 50 Indian cities." `
  @(
    @{ text = 'Cafes & Galleries'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'CCTV Perimeters'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = '50 Cities India'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg }
  ) `
  'yaarova.vercel.app/venues' `
  'single' `
  @((Join-Path $imgDir 'venue_garden_cafe_jaipur.jpg'))

# 7. Docs
Render-RouteBanner `
  (Join-Path $ogDir 'docs.jpg') `
  $false $cIndigo 'INTERACTIVE HANDBOOK' `
  "Role Guides, Diagrams &`nSitemap" `
  "Visual step-by-step journeys for Visitors, Members, Companions, Moderators & Admins plus full directory." `
  @(
    @{ text = 'Role Workflows'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'Visual Sitemap'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'Quick Start'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg }
  ) `
  'yaarova.vercel.app/docs' `
  'single' `
  @((Join-Path $imgDir 'hero_hangout_cafe.jpg'))

# 8. Legal
Render-RouteBanner `
  (Join-Path $ogDir 'legal.jpg') `
  $false $cSlate 'LEGAL & TRUST CENTER' `
  "Transparent Policies &`nGrievance Desk" `
  "Terms, DPDP Privacy Policy, Cancellation & Refunds, Disclaimer, Community Guidelines & Host Agreement." `
  @(
    @{ text = 'Terms & Privacy'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'Refund Rules'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg },
    @{ text = 'Contact Desk'; bg = $pillCreamBg; bd = $pillWarmBd; fg = $pillDarkFg }
  ) `
  'yaarova.vercel.app/terms' `
  'single' `
  @((Join-Path $imgDir 'venue_palladio_jaipur.jpg'))

# 9. Companion Cards (all 13 seeded companions)
$companions = @(
  @{ id = 'aanya-s'; name = 'Aanya S.'; age = 28; city = 'Jaipur'; tagline = 'Conservation Architect & Heritage Researcher'; rate = 850; img = 'aanya_jaipur_portrait.jpg'; lgbtq = $false },
  @{ id = 'aarav-k'; name = 'Aarav K.'; age = 29; city = 'Jaipur'; tagline = 'Cultural Walks · Chai Connoisseur'; rate = 750; img = 'aarav_jaipur_portrait.jpg'; lgbtq = $false },
  @{ id = 'pooja-r'; name = 'Pooja R.'; age = 26; city = 'Jaipur'; tagline = 'Fashion Stylist · PR Consultant'; rate = 950; img = 'pooja_jaipur_portrait.jpg'; lgbtq = $false },
  @{ id = 'kabir-m'; name = 'Kabir M.'; age = 31; city = 'Jaipur'; tagline = 'Tech Consultant · Cinephile'; rate = 700; img = 'kabir_jaipur_portrait.jpg'; lgbtq = $false },
  @{ id = 'vikram-p'; name = 'Vikram P.'; age = 34; city = 'Jaipur'; tagline = 'Literary Critic · Bookstore Explorer'; rate = 800; img = 'vikram_jaipur_portrait.jpg'; lgbtq = $false },
  @{ id = 'meera-v'; name = 'Meera V.'; age = 27; city = 'Bengaluru'; tagline = 'Botanical Illustrator · Museum Docent'; rate = 900; img = 'meera_bengaluru_portrait.jpg'; lgbtq = $false },
  @{ id = 'rohan-d'; name = 'Rohan D.'; age = 30; city = 'Delhi NCR'; tagline = 'Theatre Actor · Delhi Heritage Chronicler'; rate = 850; img = 'rohan_delhi_portrait.jpg'; lgbtq = $false },
  @{ id = 'ananya-t'; name = 'Ananya T.'; age = 29; city = 'Mumbai'; tagline = 'Art Curator · Kala Ghoda Guide'; rate = 1100; img = 'ananya_mumbai_portrait.jpg'; lgbtq = $false },
  @{ id = 'diya-n'; name = 'Diya N.'; age = 25; city = 'Pune'; tagline = 'UX Designer · Koregaon Park Cafe & Arcade Buddy'; rate = 750; img = 'diya_pune_portrait.jpg'; lgbtq = $false },
  @{ id = 'kunal-v'; name = 'Kunal V.'; age = 28; city = 'Ahmedabad'; tagline = 'Urban Architect · Heritage Pols & Startup Coffee'; rate = 700; img = 'kunal_ahmedabad_portrait.jpg'; lgbtq = $false },
  @{ id = 'riya-lgbtq-bom'; name = 'Riya K.'; age = 26; city = 'Mumbai'; tagline = 'LGBTQ+ Safe Circle · Lesbian & Queer Book & Cafe Host'; rate = 900; img = 'riya_mumbai_lgbtq_portrait.jpg'; lgbtq = $true },
  @{ id = 'dev-lgbtq-blr'; name = 'Dev A.'; age = 27; city = 'Bengaluru'; tagline = 'LGBTQ+ Community Host · Gay & Queer Social Friend'; rate = 850; img = 'dev_bengaluru_lgbtq_portrait.jpg'; lgbtq = $true },
  @{ id = 'zoya-lgbtq-del'; name = 'Zoya M.'; age = 28; city = 'Delhi NCR'; tagline = 'Queer, Non-Binary & Lesbian Inclusive Art & Event Companion'; rate = 950; img = 'zoya_delhi_lgbtq_portrait.jpg'; lgbtq = $true }
)

foreach ($c in $companions) {
  Render-CompanionCard `
    (Join-Path $compOgDir "$($c.id).jpg") `
    $c.name $c.age $c.city $c.tagline $c.rate `
    (Join-Path $imgDir $c.img) `
    ([bool]$c.lgbtq)
}

$emblem.Dispose()
Write-Host "Generated all 8 route OG banners, public/og-image.jpg, and 13 companion OG cards for Yaarova."
