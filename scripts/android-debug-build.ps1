param(
  [switch]$Install
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$androidSdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { 'C:\Android\Sdk' }
$ndkRoot = Get-ChildItem -LiteralPath (Join-Path $androidSdk 'ndk') -Directory |
  Sort-Object { [version]$_.Name } -Descending |
  Select-Object -First 1

if (-not $ndkRoot) {
  throw "Android NDK가 없습니다: $androidSdk\ndk"
}

$toolchain = Join-Path $ndkRoot.FullName 'toolchains\llvm\prebuilt\windows-x86_64\bin'
$compiler = Join-Path $toolchain 'x86_64-linux-android24-clang.cmd'
$cppCompiler = Join-Path $toolchain 'x86_64-linux-android24-clang++.cmd'
$archiver = Join-Path $toolchain 'llvm-ar.exe'
$nativeLibrary = Join-Path $projectRoot 'src-tauri\target\x86_64-linux-android\debug\libcrowshow_lib.so'
$jniDirectory = Join-Path $projectRoot 'src-tauri\gen\android\app\src\main\jniLibs\x86_64'
$apk = Join-Path $projectRoot 'src-tauri\gen\android\app\build\outputs\apk\x86_64\debug\app-x86_64-debug.apk'

Push-Location $projectRoot
try {
  & npm.cmd run build
  if ($LASTEXITCODE -ne 0) { throw '프런트엔드 빌드에 실패했습니다.' }

  & (Join-Path $PSScriptRoot 'android-native-build.ps1') -Target x86_64 -SkipFrontend
  # This direct Gradle path bypasses the CLI that normally writes version properties.
  $appVersion = (Get-Content -LiteralPath (Join-Path $projectRoot 'src-tauri\tauri.conf.json') -Raw | ConvertFrom-Json).version
  $versionParts = [version]$appVersion
  $versionCode = $versionParts.Major * 1000000 + $versionParts.Minor * 1000 + $versionParts.Build
  Set-Content -LiteralPath (Join-Path $projectRoot 'src-tauri\gen\android\app\tauri.properties') -Value "tauri.android.versionName=$appVersion`ntauri.android.versionCode=$versionCode" -Encoding ascii

  Push-Location (Join-Path $projectRoot 'src-tauri\gen\android')
  try {
    & .\gradlew.bat assembleX86_64Debug -x :app:rustBuildX86_64Debug --no-daemon
    if ($LASTEXITCODE -ne 0) { throw 'Android APK 조립에 실패했습니다.' }
  } finally {
    Pop-Location
  }

  if ($Install) {
    $adb = Join-Path $androidSdk 'platform-tools\adb.exe'
    & $adb install -r $apk
    if ($LASTEXITCODE -ne 0) { throw 'APK 설치에 실패했습니다.' }
  }

  Write-Host "APK: $apk"
} finally {
  Pop-Location
}
