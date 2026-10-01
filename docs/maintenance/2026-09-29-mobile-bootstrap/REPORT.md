# Android 모바일 개발 환경 및 초기 구현 보고서

## 완료 범위

- Android Studio AI-261 실행 확인
- JDK 25.0.3, Android SDK/빌드 도구 API 37, NDK 28.2 확인
- Android Emulator 37.1.11와 Google APIs x86_64 시스템 이미지 설치
- Pixel 7 기반 `CrowShow_API_37` AVD 생성 및 Android 17 부팅 확인
- Rust Android 4개 타깃 확인
- Tauri Android 프로젝트를 `src-tauri/gen/android`에 초기화
- Android에서 지원하지 않는 single-instance 플러그인을 데스크톱 빌드로 한정
- Android/iOS WebView를 데스크톱 런타임으로 오인하지 않도록 수정
- 세로형 모바일 화면에서 상단·하단 도구 모음, 시스템 상태 표시줄, 제스처 영역 대응
- Windows 심볼릭 링크 권한 없이 x86_64 디버그 APK를 만드는 반복 빌드 명령 추가

## 검증 결과

- `npm run build`: 통과
- `npm run lint`: 통과
- `cargo check --manifest-path src-tauri/Cargo.toml`: 통과
- `node scripts/regression.cjs`: 7개 회귀 항목 통과
- `npm run android:build:debug`: 통과
- APK 설치: 통과
- Android 17/API 37 에뮬레이터 콜드 스타트: 통과
- Android 시스템 PDF 선택기 호출: 통과
- 앱 프로세스의 치명적 오류 또는 크래시: 없음

검증 화면은 `android-17-start-screen.png`에 보존했다. 에뮬레이터 로그의 MESA rendernode 메시지는 헤드리스 에뮬레이터의 그래픽 장치 경고이며 앱 크래시와 관련되지 않았다.

## 생성 APK

`src-tauri/gen/android/app/build/outputs/apk/x86_64/debug/app-x86_64-debug.apk`

이 APK는 에뮬레이터 검증용 x86_64 디버그 빌드이다. 실기기 배포용 arm64 APK/AAB와 서명 키 구성은 배포 단계에서 진행한다.

## Windows 설정 제약

표준 `tauri android build`는 현재 Windows 계정에서 심볼릭 링크 생성 권한이 없어 중단된다. 보안 설정을 자동 변경하지 않고, `scripts/android-debug-build.ps1`에서 네이티브 라이브러리를 복사해 Gradle 조립을 수행하도록 구성했다. Windows 개발자 모드를 사용자가 직접 활성화하면 표준 Tauri 명령도 사용할 수 있다.
