# Download all card images from card-images subdirectories, then zip them

$baseUrls = @(
    "https://circuitboardgames.com/card-images/attacks/",
    "https://circuitboardgames.com/card-images/extras/",
    "https://circuitboardgames.com/card-images/skills/",
    "https://circuitboardgames.com/card-images/sub-systems/",
    "https://circuitboardgames.com/card-images/terrain/",
    "https://circuitboardgames.com/card-images/weapons/"
)

$outputDir = "card-photos"
$zipName = "card-photos-$(Get-Date -Format 'yyyyMMdd').zip"

# Ensure output directory exists
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
    Write-Host "Created output directory: $outputDir" -ForegroundColor Cyan
}

$totalDownloaded = 0
$totalFailed = 0

foreach ($baseUrl in $baseUrls) {
    # Derive subdirectory name from URL (e.g. "attacks" from ".../attacks/")
    $subdir = ($baseUrl -replace '.*/card-images/', '').TrimEnd('/')
    $localDir = Join-Path $outputDir $subdir
    if (-not (Test-Path $localDir)) {
        New-Item -ItemType Directory -Path $localDir | Out-Null
    }

    Write-Host "`nFetching directory listing from: $baseUrl" -ForegroundColor Cyan

    try {
        $response = Invoke-WebRequest -Uri $baseUrl -UseBasicParsing

        # Extract image links from href attributes
        $links = $response.Links |
            Where-Object { $_.href -match '\.(png|jpg|jpeg|gif|webp)$' } |
            Select-Object -ExpandProperty href

        # Fallback to regex if .Links is empty
        if ($links.Count -eq 0) {
            $pattern = 'href="([^"]+\.(png|jpg|jpeg|gif|webp))"'
            $regexMatches = [regex]::Matches($response.Content, $pattern)
            $links = $regexMatches | ForEach-Object { $_.Groups[1].Value }
        }

        Write-Host "Found $($links.Count) image files" -ForegroundColor Green

        $count = 0
        foreach ($link in $links) {
            $count++
            # Strip any path prefix — keep only the filename
            $fileName = [System.IO.Path]::GetFileName($link)
            $fileUrl  = $baseUrl + $fileName
            $outputPath = Join-Path $localDir $fileName

            try {
                Write-Host "[$count/$($links.Count)] Downloading: $fileName" -ForegroundColor White
                Invoke-WebRequest -Uri $fileUrl -OutFile $outputPath -UseBasicParsing
                $totalDownloaded++
            } catch {
                Write-Host "  Failed to download $fileName : $_" -ForegroundColor Red
                $totalFailed++
            }
        }
        # Rename files that contain "Front" in the stem (e.g. X1Front.png → X1.png)
        Get-ChildItem -Path $localDir -File | Where-Object { $_.BaseName -like '*Front*' } | ForEach-Object {
            $newName = $_.Name -replace 'Front', ''
            $newPath = Join-Path $localDir $newName
            Rename-Item -Path $_.FullName -NewName $newPath
            Write-Host "  Renamed: $($_.Name) → $newName" -ForegroundColor DarkGray
        }
    } catch {
        Write-Host "Error fetching directory listing for $baseUrl : $_" -ForegroundColor Red
    }
}

Write-Host "`n--- Download Summary ---" -ForegroundColor Cyan
Write-Host "Downloaded : $totalDownloaded" -ForegroundColor Green
Write-Host "Failed     : $totalFailed"     -ForegroundColor Red

# Create zip archive of the downloaded images
$fileCount = (Get-ChildItem -Path $outputDir -Recurse -File).Count
if ($fileCount -gt 0) {
    Write-Host "`nCreating zip archive: $zipName" -ForegroundColor Cyan

    if (Test-Path $zipName) {
        Remove-Item $zipName -Force
    }

    Compress-Archive -Path "$outputDir\*" -DestinationPath $zipName
    $zipSize = [math]::Round((Get-Item $zipName).Length / 1MB, 2)
    Write-Host "Archive created: $zipName ($zipSize MB)" -ForegroundColor Green
} else {
    Write-Host "`nNo files in $outputDir — skipping zip creation." -ForegroundColor Yellow
}

Write-Host "`nDone!" -ForegroundColor Green
