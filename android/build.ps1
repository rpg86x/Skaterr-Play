param([string]$Root = $PSScriptRoot, [string]$Name = 'SkaterR-9.4-Android', [string]$ExtraClasspath = '',
    [string]$Sdk = "$env:USERPROFILE\AppData\Local\Android\Sdk", [string]$Java = 'C:\Program Files\Microsoft\jdk-11.0.16.101-hotspot')
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if ([IO.Path]::GetFullPath($Root) -eq [IO.Path]::GetFullPath($PSScriptRoot)) {
    $gameRoot = Split-Path $PSScriptRoot -Parent
    New-Item -ItemType Directory -Force -Path "$Root\assets", "$Root\assets\licenses" | Out-Null
    foreach ($asset in @('index.html','style.css') + @(Get-ChildItem -LiteralPath $gameRoot -File -Filter '*.js' | ForEach-Object Name)) {
        Copy-Item -LiteralPath (Join-Path $gameRoot $asset) -Destination (Join-Path "$Root\assets" $asset)
    }
    foreach ($folder in @('art','audio','physics')) {
        Copy-Item -LiteralPath (Join-Path $gameRoot $folder) -Destination "$Root\assets" -Recurse -Force
    }
    Copy-Item -LiteralPath "$gameRoot\tools\vendor\godotskate\LICENSE" -Destination "$Root\assets\licenses\GodotSkate-MIT.txt"
}
$bt = Join-Path $sdk 'build-tools\34.0.0'
$platform = Join-Path $sdk 'platforms\android-34\android.jar'
$out = Join-Path $Root 'build'
function Run([string]$exe, [string[]]$arguments) {
    & $exe @arguments
    if ($LASTEXITCODE -ne 0) { throw "Build failed: $exe ($LASTEXITCODE)" }
}
New-Item -ItemType Directory -Force -Path $out, "$out\classes", "$out\dex" | Out-Null
$sources = @(Get-ChildItem (Join-Path $Root 'src') -Recurse -Filter '*.java' | ForEach-Object FullName)
$cp = $platform
if ($ExtraClasspath) { $cp += ';' + $ExtraClasspath }
Run "$java\bin\javac.exe" (@('-encoding', 'UTF-8', '-source', '8', '-target', '8', '-classpath', $cp, '-d', "$out\classes") + $sources)
Run "$java\bin\jar.exe" @('cf', "$out\classes.jar", '-C', "$out\classes", '.')
Run "$java\bin\java.exe" @('-cp', "$bt\lib\d8.jar", 'com.android.tools.r8.D8', '--lib', $platform, '--min-api', '26', '--output', "$out\dex", "$out\classes.jar")
$pack = @('package', '-f', '-M', "$Root\AndroidManifest.xml", '-I', $platform, '-F', "$out\unsigned.apk")
$pack += @('-0','mp3')
if (Test-Path "$Root\res") { $pack += @('-S', "$Root\res") }
if (Test-Path "$Root\assets") { $pack += @('-A', "$Root\assets") }
Run "$bt\aapt.exe" $pack
Push-Location "$out\dex"
try { Run "$bt\aapt.exe" @('add', "$out\unsigned.apk", 'classes.dex') } finally { Pop-Location }
Run "$bt\zipalign.exe" @('-f', '4', "$out\unsigned.apk", "$out\aligned.apk")
$key = Join-Path $out 'local-debug.keystore'
if (-not (Test-Path -LiteralPath $key)) {
    Run "$java\bin\keytool.exe" @('-genkeypair', '-keystore', $key, '-storepass', 'android', '-keypass', 'android', '-alias', 'androiddebugkey', '-dname', 'CN=Local Android Build', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000')
}
Run "$java\bin\java.exe" @('-jar', "$bt\lib\apksigner.jar", 'sign', '--ks', $key, '--ks-pass', 'pass:android', '--out', "$out\$Name.apk", "$out\aligned.apk")
Run "$java\bin\java.exe" @('-jar', "$bt\lib\apksigner.jar", 'verify', '--verbose', "$out\$Name.apk")
Write-Output "APK: $out\$Name.apk"

