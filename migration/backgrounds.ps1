param([switch]$Check)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..')).Path
$images = @{
    'top27.png' = 'bussei\portal\src\public\images'
    'top21.png' = 'ai-bussei\src\public\images'
    'top26.png' = 'tools-bussei\src\public\images'
}
foreach ($name in $images.Keys) {
    $target = Join-Path (Join-Path $root $images[$name]) $name
    if (Test-Path -LiteralPath $target -PathType Leaf) { continue }
    $source = Join-Path $root "bussei-backgrounds\$name"
    if (!(Test-Path -LiteralPath $source -PathType Leaf)) {
        # Older workspaces may still use the original source locations.
        $source = if ($name -eq 'top21.png') { Join-Path $root $name } else { Join-Path $root "..\website\docs\img\$name" }
    }
    if (!(Test-Path -LiteralPath $source -PathType Leaf) -or
        ((Get-Item -LiteralPath $source).Attributes -band [IO.FileAttributes]::Offline)) {
        Write-Warning "Waiting for local image $name. Keeping current background."
        continue
    }
    Write-Host "$source -> $target"
    if ($Check) { continue }
    $bytes = [IO.File]::ReadAllBytes($source)
    if ([BitConverter]::ToString($bytes,0,8) -ne '89-50-4E-47-0D-0A-1A-0A') { throw "Invalid PNG: $name" }
    $stream = [IO.File]::Open($target,[IO.FileMode]::CreateNew)
    try { $stream.Write($bytes,0,$bytes.Length) } finally { $stream.Dispose() }
}
