# CrowShow Mobile 개발 가이드

## 프로젝트 위치

`D:\App coding\CrowShow_m`

Windows PC판은 `D:\App coding\CrowShow`에서 별도로 관리합니다. 모바일 변경을 PC판
폴더에 적용하지 않습니다.

## 개발 환경

- Node.js 20 이상과 npm
- Rust stable 및 Android 타깃 4종
- Android Studio
- Android SDK/Build Tools API 37
- Android NDK 28.2
- JDK 25
- 검증 AVD: `CrowShow_API_37` (Pixel 7, Android 17, x86_64)

## 설치와 검사

```powershell
cd "D:\App coding\CrowShow_m"
npm.cmd install
npm.cmd run build
npm.cmd run lint
npm.cmd test
cargo fmt --manifest-path src-tauri\Cargo.toml --check
```

## Android APK 빌드

```powershell
npm.cmd run android:build:debug
```

Windows의 심볼릭 링크 제한을 피하기 위해 이 명령은 프런트엔드와 Rust x86_64
라이브러리를 빌드한 뒤 Gradle로 APK를 조립합니다.

`npm.cmd run build`는 오프라인 한글 PDF 리소스도 함께 준비합니다.
모바일 저장소에는 Windows 배포 아이콘이 없으므로 기본 Windows `cargo check` 대신
Android 빌드로 Rust와 패키지를 검증합니다.

생성 위치:

```text
src-tauri\gen\android\app\build\outputs\apk\x86_64\debug\app-x86_64-debug.apk
```

## 에뮬레이터 설치와 실행

```powershell
& "C:\Android\Sdk\emulator\emulator.exe" -avd CrowShow_API_37
& "C:\Android\Sdk\platform-tools\adb.exe" install -r "D:\App coding\CrowShow_m\src-tauri\gen\android\app\build\outputs\apk\x86_64\debug\app-x86_64-debug.apk"
& "C:\Android\Sdk\platform-tools\adb.exe" shell am start -n "lab.crowscience.crowshow.debug/lab.crowscience.crowshow.MainActivity"
```

## 주요 경로

- `src`: React 기반 공통 PDF·필기·발표 UI
- `src-tauri/src`: Tauri Rust 진입점
- `src-tauri/gen/android`: Android Gradle 프로젝트
- `scripts/android-debug-build.ps1`: Windows용 x86_64 APK 조립 스크립트
- `docs/maintenance/2026-09-29-mobile-bootstrap`: 초기 모바일 환경 검증 자료

## 다음 개발 범위

- Android 문서 열기·공유 인텐트 완성
- 터치 필기와 화면 회전 검증
- 백그라운드 복귀와 저메모리 대응
- arm64 실기기 빌드
- 릴리스 서명과 AAB 생성
