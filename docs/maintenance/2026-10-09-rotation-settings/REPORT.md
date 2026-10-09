# 회전 후 메뉴 터치·설정 배치·한국어 입력 수정

작업일 2026-10-09 / CrowShow 모바일 1.2.2, Android versionCode 1002002

## 원인과 변경

- Android API 37의 edge-to-edge 화면에서 상태 표시줄과 카메라 cutout이 상단 메뉴를 덮었다. 기존 CSS의 여백은 좁은 세로 화면에서만 적용되어 회전하면 사라졌다. MainActivity에서 systemBars + displayCutout 인셋을 실제 콘텐츠에 적용하고 회전할 때 다시 계산하도록 했다. 임의의 24/18px CSS 여백은 제거했다.
- 세로 화면 CSS가 발표자·전환·소리·삭제 등의 버튼을 숨기고 나머지 버튼을 축소했다. 이제 전체 메뉴를 유지하며 상단 명령줄을 가로 스크롤한다. 버튼은 최소 40px 터치 영역을 갖고 축소되지 않는다.
- 설정 카드의 긴 설명과 조작부가 가로 배치/줄바꿈 금지 때문에 겹쳤다. 카드 안에서 설명과 조작부를 세로로 배치하고, 작은 화면은 한 열로 표시한다. 콘텐츠 크기로 카드 높이를 계산하고 본문만 스크롤하여 테마 버튼이 다음 카드로 넘치는 것도 해결했다.
- Gradle configuration cache가 이전 앱 버전을 계속 사용했다. tauri.conf.json을 providers.fileContents로 읽어 설정 캐시가 버전 변경을 추적하도록 수정했다.
- 에뮬레이터 Gboard에는 English (US)만 등록되어 있었다. 한국어 두벌식을 추가했다. 아이콘만 보이는 Gboard 보조 도구모음에서 Show on-screen keyboard(Alt+K)를 선택하면 전체 키보드가 표시된다.
- CrowShow는 자체 펜 입력을 처리하므로 WebView의 자동 손글씨 요청을 비활성화했다. 에뮬레이터에서도 stylus_handwriting_enabled=0, show_ime_with_hard_keyboard=1을 설정했다. Gboard 보조 도구모음 자체는 하드웨어 키보드 입력 시 계속 나타날 수 있으며, Alt+K로 전체 키보드를 표시할 수 있다.

## 검증

- npm lint, 기존 회귀 테스트, 프런트엔드 및 전체 Gradle APK 빌드 통과.
- 모바일 브라우저 412×915 → 914×411 → 412×915: 모든 상단 명령 표시/가로 스크롤 접근, 열기 파일 선택, All 확인창, 전환·소리 값 변경, 저장 메뉴, 발표 시작/종료 통과.
- 격리된 테스트 PDF에 펜 필기를 만든 뒤 All → 전체 삭제를 눌러 필기 및 이력 삭제를 확인했다. 사용자 문서의 All 확인창 테스트는 취소했으며 실제 필기를 삭제하지 않았다.
- 실제 Android에서도 세로 → 가로 → 세로 회전 후 Android input tap으로 All 버튼을 터치하여 확인창이 열리는 것을 확인했다. 저장·설정·발표 시작/종료도 통과했다.
- 실제 WebView 경계: 세로 [0,136][1080,2337], 가로 [136,74][2400,1017]. 메뉴가 시스템 바와 cutout의 터치 영역을 벗어난다.
- 설정의 설명/조작부 교차 및 카드 밖으로의 넘침 검사를 통과했다. 세로 설정 스크린샷을 실제 이미지로 검토했다.
- Computer Use로 Gboard 한국어를 선택하고 PC 키보드 g → k → s를 눌렀다. 실제 Android textarea가 ㅎ → 하 → 한으로 조합되었으며 마지막 값은 한이었다. 테스트 입력은 취소했다.
- 설치된 APK의 versionName=1.2.2, versionCode=1002002 확인. 이번 검증은 API 37 x86_64 에뮬레이터이며 ARM 실기기는 별도 검증하지 않았다.

## 사용 방법

상단 메뉴는 좌우로 밀어 열기, 슬라이드쇼, 발표자, 전환, 소리, 실행 취소/다시 실행, 지우기, All, 저장, 설정을 선택한다. All은 전체 삭제 확인창을 먼저 연다. 되돌릴 필기 이력이 없는 경우 실행 취소/다시 실행은 비활성 상태다.

한국어 입력에 Android Studio 한국어 언어팩은 필요하지 않다. 설정할 곳은 에뮬레이터 내부 Android 키보드다.

1. Android Settings → System → Keyboard → On-screen keyboard(현재 API 37 화면은 Keyboard apps) → Gboard → Languages → Add keyboard → 한국어 → 두벌식 → Done. 이번 작업에서 추가 완료했다.
2. Windows 입력기는 영문 상태로 두고, CrowShow T → PDF 위 클릭 → 텍스트 입력란 클릭으로 포커스한다.
3. 아이콘만 나오면 Alt+K 또는 Gboard 도구모음의 Show on-screen keyboard를 선택한다.
4. 화면 키보드의 언어 전환 지구본을 눌러 한국어를 선택한다. 현재 에뮬레이터에서는 아래 오른쪽 지구본으로 English ↔ 한국어가 전환되었다. 스페이스바를 길게 눌러 언어를 고를 수도 있다.
5. 화면 키보드를 누르거나 PC 키보드로 입력한 뒤 완료를 누른다. Windows의 한/영 키는 호스트 IME를 바꾸므로 Android 언어 전환과 구분한다.

공식 언어 설정 안내: https://support.google.com/gboard/answer/7068494?hl=ko

APK: D:\App coding\CrowShow_m\src-tauri\gen\android\app\build\outputs\apk\x86_64\debug\app-x86_64-debug.apk

스크린샷: settings-412.png, settings-914.png, android-settings-0.png, android-settings-1.png, gboard-korean.png, android-korean-input.png. 임시 검증 스크립트는 D:\App coding\_archive\2026-10-09-crowshow-rotation-settings에 보존한다. PC 프로젝트는 변경하지 않았다.
