param(
    [string]$RhwpSource,
    [switch]$Offline
)

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$pinnedRhwp = '981ce66b4183b13c1a3b5907e04a8969c8c42034'
if (!$RhwpSource) { $RhwpSource = Join-Path $project 'vendor\rhwp' }
$source = (Resolve-Path -LiteralPath $RhwpSource).Path
if ((git -C $source rev-parse HEAD) -ne $pinnedRhwp -or $LASTEXITCODE -ne 0) {
    throw "Expected rhwp source commit $pinnedRhwp."
}
git -C $source apply --reverse --check (Join-Path $PSScriptRoot 'patches\rhwp-0.9.1-column-layout.patch')
if ($LASTEXITCODE -ne 0) { throw 'Apply the bundled CrowShow layout patch before building.' }
if ($Offline) { $env:CARGO_NET_OFFLINE = 'true' }
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { 'C:\Android\Sdk' }
$env:ANDROID_HOME = $sdk
$ndk = Get-ChildItem -LiteralPath (Join-Path $sdk 'ndk') -Directory |
    Sort-Object { [version]$_.Name } -Descending | Select-Object -First 1
if (!$ndk) { throw 'Android NDK not installed.' }
$llvm = Join-Path $ndk.FullName 'toolchains\llvm\prebuilt\windows-x86_64\bin'
$env:CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER = Join-Path $llvm 'aarch64-linux-android24-clang.cmd'
$env:CC_aarch64_linux_android = $env:CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER
$env:AR_aarch64_linux_android = Join-Path $llvm 'llvm-ar.exe'
$env:CARGO_PROFILE_DEV_DEBUG = '0'
$env:CARGO_PROFILE_DEV_OPT_LEVEL = '1'
$rhwpTarget = Join-Path $project 'src-tauri\target\rhwp'
cargo +stable build --locked --manifest-path (Join-Path $source 'Cargo.toml') --bin rhwp --target aarch64-linux-android --target-dir $rhwpTarget
if ($LASTEXITCODE -ne 0) { throw 'Android rhwp build failed.' }
$android = Join-Path $project 'src-tauri\gen\android'
$jni = Join-Path $android 'app\src\main\jniLibs\arm64-v8a'
New-Item -ItemType Directory -Path $jni -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $rhwpTarget 'aarch64-linux-android\debug\rhwp') -Destination (Join-Path $jni 'libcrowshow_rhwp.so') -Force
& (Join-Path $PSScriptRoot 'android-native-build.ps1') -Target aarch64 -Release
Push-Location $android
try {
    $args = @(':app:assembleArm64PrivateApk', '--no-daemon')
    # Kotlin incremental caches cannot relativize Tauri sources on another drive.
    $cargoHome = if ($env:CARGO_HOME) { $env:CARGO_HOME } else { Join-Path $HOME '.cargo' }
    if ([IO.Path]::GetPathRoot($cargoHome) -ne [IO.Path]::GetPathRoot($project)) {
        $args += '-Pkotlin.incremental=false'
    }
    if ($Offline) {
        $args += @('--offline', '-x', ':app:lintVitalArm64PrivateApk',
            '-x', ':app:lintVitalAnalyzeArm64PrivateApk', '-x', ':app:lintVitalReportArm64PrivateApk')
    }
    & .\gradlew.bat @args
    if ($LASTEXITCODE -ne 0) { throw 'Private APK packaging failed.' }
} finally {
    Pop-Location
}
