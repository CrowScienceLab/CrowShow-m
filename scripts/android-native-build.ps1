param(
  [ValidateSet('x86_64','aarch64','armv7','i686')][string]$Target = 'x86_64',
  [switch]$Release,
  [switch]$SkipFrontend
)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$androidSdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { 'C:\Android\Sdk' }
$ndkRoot = Get-ChildItem -LiteralPath (Join-Path $androidSdk 'ndk') -Directory |
  Sort-Object { [version]$_.Name } -Descending | Select-Object -First 1
if (-not $ndkRoot) { throw 'Android NDK를 찾을 수 없습니다.' }
$targetConfig = @{
  x86_64 = @('x86_64-linux-android', 'x86_64-linux-android', 'x86_64', 'x86_64')
  aarch64 = @('aarch64-linux-android', 'aarch64-linux-android', 'aarch64', 'arm64-v8a')
  armv7 = @('armv7-linux-androideabi', 'armv7a-linux-androideabi', 'arm', 'armeabi-v7a')
  i686 = @('i686-linux-android', 'i686-linux-android', 'x86', 'x86')
}[$Target]
$triple, $compilerPrefix, $architecture, $abi = $targetConfig
$toolchain = Join-Path $ndkRoot.FullName 'toolchains\llvm\prebuilt\windows-x86_64\bin'
$compiler = Join-Path $toolchain "$($compilerPrefix)24-clang.cmd"
$cppCompiler = Join-Path $toolchain "$($compilerPrefix)24-clang++.cmd"
$archiver = Join-Path $toolchain 'llvm-ar.exe'
foreach ($required in @($compiler,$cppCompiler,$archiver)) {
  if (-not (Test-Path -LiteralPath $required)) { throw "빌드 도구를 찾을 수 없습니다: $required" }
}
# Android Studio may still have the PATH captured before Node/Rust installation.
$env:PATH = "$toolchain;$env:ProgramFiles\nodejs;$env:USERPROFILE\.cargo\bin;$env:PATH"
$targetEnv = $triple.Replace('-','_')
[Environment]::SetEnvironmentVariable("CC_$targetEnv", $compiler, 'Process')
[Environment]::SetEnvironmentVariable("CXX_$targetEnv", $cppCompiler, 'Process')
[Environment]::SetEnvironmentVariable("AR_$targetEnv", $archiver, 'Process')
[Environment]::SetEnvironmentVariable("CARGO_TARGET_$($targetEnv.ToUpperInvariant())_LINKER", $compiler, 'Process')
$env:TAURI_ENV_TARGET_TRIPLE = $triple
$env:TAURI_ENV_ARCH = $architecture
$env:TAURI_ENV_PLATFORM = 'android'
$env:TAURI_ENV_FAMILY = 'unix'
Push-Location $projectRoot
try {
  if (-not $SkipFrontend) {
    & npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw '프런트엔드 빌드 실패' }
  }
  $cargoArgs = @('build','--manifest-path','src-tauri\Cargo.toml','--target',$triple,'--features','tauri/custom-protocol')
  if ($Release) { $cargoArgs += '--release' }
  & cargo.exe @cargoArgs
  if ($LASTEXITCODE -ne 0) { throw 'Android Rust 빌드 실패' }
  $profile = if ($Release) { 'release' } else { 'debug' }
  $library = Join-Path $projectRoot "src-tauri\target\$triple\$profile\libcrowshow_lib.so"
  $destination = Join-Path $projectRoot "src-tauri\gen\android\app\src\main\jniLibs\$abi"
  New-Item -ItemType Directory -Force -Path $destination | Out-Null
  Copy-Item -LiteralPath $library -Destination (Join-Path $destination 'libcrowshow_lib.so') -Force
} finally { Pop-Location }
