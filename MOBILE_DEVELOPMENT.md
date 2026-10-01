# CrowShow 모바일 개발 순서

## 1. 개발 환경 기준선

- Android Studio, JDK, Android SDK/NDK, Rust Android 타깃을 확인한다.
- Android 17(API 37) 에뮬레이터에서 앱 설치와 실행을 확인한다.
- Windows에서는 Android를 개발·검증하고, iOS 빌드는 추후 macOS와 Xcode에서 수행한다.

## 2. 공통 코드의 모바일 호환

- 데스크톱 전용 Tauri 플러그인과 Windows 명령을 모바일 빌드에서 제외한다.
- 파일 선택, 저장, 공유, 전체 화면을 Android 동작에 맞게 연결한다.
- 터치 입력과 화면 회전에 대응하고 모바일에서 사용할 수 없는 메뉴는 숨긴다.

## 3. 모바일 UI

- 세로·가로 화면에서 명령 모음, 슬라이드 영역, 필기 도구가 겹치지 않게 구성한다.
- 상태 표시줄과 제스처 내비게이션 영역을 피한다.
- 최소 44px 터치 영역, 한 손 조작, 가로 스크롤 가능한 도구 모음을 적용한다.

## 4. 기능 검증

- Android 시스템 파일 선택기로 PDF를 연다.
- 다중 페이지 PDF 렌더링, 페이지 이동, 확대, 필기, 저장을 검증한다.
- 앱 중단·재개, 화면 회전, 큰 PDF, 낮은 메모리 상황을 확인한다.

## 5. 배포 준비

- Android 앱 아이콘과 스플래시 화면을 적용한다.
- 릴리스 키와 AAB 빌드를 별도로 구성한다.
- 개인정보 처리, 저장소 접근, 오픈소스 고지를 검토한 뒤 내부 테스트 트랙에 배포한다.

## 현재 개발 명령

```powershell
npm run android:build:debug
```

현재 Windows 설정에서는 Tauri CLI의 심볼릭 링크 생성이 제한될 수 있어 위 명령이 x86_64 에뮬레이터용 APK를 복사 방식으로 조립한다. 생성 파일은 `src-tauri/gen/android/app/build/outputs/apk/x86_64/debug/app-x86_64-debug.apk`이다.
