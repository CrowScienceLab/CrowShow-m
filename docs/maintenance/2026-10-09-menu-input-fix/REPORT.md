# CrowShow 모바일 메뉴·입력·재실행 수정

작업일: 2026-10-09 / 모바일 버전: 1.2.1 (1002001)

## 증상과 수정

| 증상 | 확인한 원인 | 수정 |
| --- | --- | --- |
| 색상·두께·도형 서브 메뉴가 표시되지 않음 | 가로 스크롤 도구모음의 overflow가 자식 팝업을 잘라냄 | 팝업을 document.body의 포털로 옮기고 화면 안에서 표시 |
| 텍스트 입력이 어려움 | AVD의 hw.keyboard=no, 확대/변환된 슬라이드 내부의 입력창, 입력마다 다시 포커스하는 효과 | hw.keyboard=yes, 고정 위치 편집창, 편집창을 열 때만 포커스, adjustResize |
| 상단 메뉴가 작동하지 않는 것처럼 보임 | 시작 화면의 열기·설정이 장식 요소이며, 시작 화면에 설정 모달이 없음; 발표 모드에서 도구 자동 숨김 | 실제 열기·설정 버튼 연결, 시작 화면 설정 모달 렌더링, 모바일 발표 도구 항상 표시, 발표 종료 버튼 추가 |
| 저장 메뉴를 눌러도 파일이 생기지 않음 | Android WebView에서 브라우저의 Blob 다운로드 링크만 호출 | Android ACTION_CREATE_DOCUMENT 연결, 선택한 URI로 파일 저장, 실패 알림, 취소 처리 |
| CreateProcess error=2 / armeabi-v7a 경고 | Gradle Rust 빌드의 npm 실행 경로와 일시적인 Tauri CLI 연결 의존성, 에뮬레이터와 다른 기본 ABI | PowerShell의 절대 경로로 독립 native 빌드 실행, Node/Rust PATH 설정, Android Studio x86_64Debug 선택 |
| 뒤로 가기 종료 뒤 충돌 | 재현 로그에서 WebView 해제 중 SIGSEGV/SIGABRT, destroying mutex with owner or contenders | 루트 뒤로 가기는 앱 태스크를 백그라운드로 이동하고 WebView 활동을 강제 종료하지 않음 |

초기 수집 버그 리포트에는 Java FATAL EXCEPTION/ANR가 없었다. 이후 실제 뒤로 가기 테스트에서 네이티브 crash 버퍼의 CrowShow 프로세스 충돌을 발견했다. 스택은 libwebviewchromium.so 및 onDetachedFromWindow를 가리켰으며, 최초 점검에서 이 문제를 앱 충돌이 없다고 확정하지 않도록 기록을 보완했다. Android Studio의 CreateProcess 오류와 이 네이티브 충돌은 서로 다른 문제다.

PDF와 필기를 저장하는 기존 IndexedDB를 초기화하지 않았다. 앱/에뮬레이터의 저장 상태 복원 자체는 오류가 아니다. 버그 리포트를 외부에 전송하지 않았다.

## 검증

- npm build, npm test, 최종 npm run lint 및 git diff --check 통과.
- 전체 Gradle assembleX86_64Debug 통과. Rust 빌드 태스크를 제외하는 우회 없이 실행했다. Android Studio의 실제 Build Project에서도 BUILD SUCCESSFUL을 확인했다.
- 실제 Android API 37 x86_64 에뮬레이터에 설치하고 최근 PDF 열기 확인.
- Computer Use로 텍스트 입력란을 클릭하고 컴퓨터 키보드의 a 키를 눌러 입력 결과를 확인했다. Android WebView의 실제 textarea 값도 a였다.
- 실제 Android에서 색상·굵기 패널, 두께 슬라이더 변경, 도형 패널, 환경 설정, 발표 도구의 지속 표시, 발표 종료 후 상단 메뉴 복원을 확인했다.
- Android 시스템 저장창에서 .crowshow 프로젝트를 저장하고 Download 폴더에 생성된 JSON 내용을 확인했다. application/json은 .json을 덧붙이므로 사용자 지정 확장자는 application/octet-stream으로 저장한다.
- 수정 후 뒤로 가기·재실행 3회: 프로세스 PID 유지, 새 네이티브 충돌 없음. 과거 crash 로그는 삭제하지 않고 보존했다.
- 모바일 브라우저 412×915 및 914×411에서 팝업 표시 범위, 텍스트 입력·완료, 프로젝트 다운로드, 설정, 발표 종료 검증. 실기기 ARM64는 이번 검증 범위에 포함하지 않았다.

스크린샷: android-keyboard.png, android-color.png, android-save.png, android-studio-build.png, browser-412.png, browser-914.png.

현재 x86_64 디버그 APK는 약 139.35 MiB다. 디버그 네이티브 심볼을 포함한다. Java/Gradle API 폐기 예정 경고와 프런트엔드 번들 크기 경고는 남아 있으나 이번 빌드를 실패시키지 않았다. 수정은 관찰된 뒤로 가기 충돌 경로에 대한 대응이며, WebView 자체의 모든 네이티브 충돌을 해결했다고 주장하지 않는다.

## 실행 방법

1. 현재 열린 Android Emulator 창에서 CrowShow를 사용한다. 최근 PDF 또는 PDF 열기를 누른다.
2. 텍스트 도구 T 선택 → PDF 위 클릭 → 화면 위 입력란 클릭 → 키보드 입력 → 완료. 한글 입력은 Android 키보드의 언어/IME 설정을 사용하며, PC의 한글 IME 전달은 별도 검증하지 않았다.
3. 세로 화면 하단 도구모음은 좌우로 밀어 숨겨진 도구와 색상 버튼을 선택한다. 색상 패널 안에서 펜 두께를 바꾼다.
4. 발표를 마치려면 항상 표시되는 발표 종료 버튼을 누른다. Android 뒤로 가기는 앱을 백그라운드로 보낸다.
5. Android Studio 프로젝트: D:\App coding\CrowShow_m\src-tauri\gen\android. Build Variants의 app은 x86_64Debug, 장치는 CrowShow API 37로 선택한다. 수정 후 Sync Project with Gradle Files를 실행했다.
6. APK: src-tauri/gen/android/app/build/outputs/apk/x86_64/debug/app-x86_64-debug.apk. x86_64 에뮬레이터용 디버그 APK이며 ARM 휴대전화용 APK는 아니다.

## 진단 자료 보관

원본 bugreport, AVD 설정 백업, crash 로그, 임시 UI 검증 스크립트는 D:\App coding\_archive\2026-10-09-crowshow-menu-input에 보관한다. 원본 로그는 저장소에 커밋하지 않는다. PC 프로젝트는 수정하지 않았다.
