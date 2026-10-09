# 모바일 발표 화면·메뉴 크기·에뮬레이터 오디오 개선

2026-10-09 / CrowShow 모바일 1.2.3 / Android versionCode 1002003

## 오디오

현재 에뮬레이터 프로세스가 `-avd CrowShow_API_37 -no-audio -no-snapshot-load -no-snapshot-save`로 실행되어 오디오가 꺼져 있었다. Android Studio 편집기 설정 문제가 아닌 에뮬레이터 실행 옵션이었다. 재확인 시 프로세스가 종료되어 있어 동일 AVD를 `-avd CrowShow_API_37` 기본 옵션으로 실행했다. 초기 재시작 명령은 상태 손실 위험으로 자동 승인 검토에서 거부되었으며, 스냅샷 삭제·앱 데이터 삭제는 수행하지 않았다.

최종 프로세스에 `-no-audio`가 없고, Android STREAM_MUSIC 음소거 false, 스피커 음량 10/15를 확인했다. CrowShow 전환 소리를 선택하면 미리 듣기를 재생하도록 개선했다. 실제 Android Web Audio의 AudioContext가 running, sampleRate 48000이며 발진기 생성이 확인되었다. PC 스피커의 실제 청취 확인은 하지 못했다. 계속 들리지 않으면 Windows 설정 → 시스템 → 소리 → 볼륨 믹서에서 Android Emulator의 음소거·출력 장치를 확인하고, CrowShow 상단 소리가 '소리 없음'으로 선택되지 않았는지 확인한다.

공식 실행 옵션 안내: https://developer.android.com/studio/run/emulator-commandline

## 화면 변경

- 세로 모드는 페이지 목록이 기본으로 닫힌다. 가로에서 세로로 회전해도 접힌다. 왼쪽 위 목록 버튼을 누르면 최대 150px, 세로 화면 폭의 38% 이하인 목록이 슬라이드 위에 열린다. 현재 슬라이드 폭을 줄이지 않으며, 페이지를 선택하면 자동으로 닫힌다. 가로 목록도 150px로 축소했다.
- 상단·하단 일반 메뉴 높이는 화면 폭 및 PDF 확대와 독립적인 44 CSS px로 고정했다. 상단 버튼은 36px, 하단 도구는 34px다. 좁은 화면의 하단 96px 두 줄 메뉴를 한 줄 가로 스크롤로 변경했다. 일반 모드에서는 메뉴 영역을 제외한 공간에 PDF가 맞춰진다.
- 전체화면 발표 도구막대는 기본으로 접힌다. 화면 아래 작은 손잡이를 누르거나 위로 밀면 올라온다. 다시 누르거나 아래로 밀면 접히고, 기본 2.5초 동안 조작하지 않으면 자동으로 내려간다. 색상·도형 메뉴가 열린 동안은 자동 숨김을 멈춘다. 접힌 버튼은 inert로 터치·키보드 조작 대상에서 제외했다.
- 색상·굵기·도형·저장은 화면 중앙의 모달 대신 호출한 버튼 옆에 붙은 서브메뉴로 열리고, 화면 밖으로 나가지 않도록 위치를 계산한다. 색상·도형 메뉴는 최대 260×220px이며 배경을 어둡게 하지 않는다. 색상 24개를 8열로 표시하고 닫기 버튼을 위에 배치했다. 가로 스크롤이 끝날 때 메뉴가 갑자기 닫히던 경우도 보정했다. 바깥 터치·닫기·Escape로 닫힌다.

## 검증

- npm run lint, npm test, TypeScript/Vite 빌드, 전체 Gradle assembleX86_64Debug 통과.
- 브라우저 914×411, 412×915, 1280×720: 상·하단 높이 44px, 세로 목록 접힘/폭, 목록이 슬라이드 폭을 줄이지 않는 점, 색상·굵기 변경, 서브메뉴 경계, 발표 도구 펼침 및 자동 숨김 통과.
- 실제 API 37 x86_64 Android 세로→가로→세로: 목록 접기, 작은 색상 메뉴, 발표 도구 손잡이의 Android input tap 및 input swipe, 자동 숨김 통과. 도형 서브메뉴 열기/닫기도 확인했다. 검증 중 사용한 색상과 전환 소리는 기존 선택으로 복원했다.
- Android 자체 screencap으로 PDF 표시와 메뉴 배치를 직접 검토했다. CDP 스크린샷은 가속 PDF 캔버스를 흰색으로 캡처하는 경우가 있어 실제 Android 캡처를 사용했다.
- Windows Computer Use는 foreground window process id 캡처 오류가 반복되어 중단했다. 실제 Android 검증은 ADB와 WebView 디버깅 연결로 수행했다.
- 설치된 versionName 1.2.3 / versionCode 1002003 확인. 검증 대상은 x86_64 에뮬레이터이며 ARM 실기기 검증은 수행하지 않았다. PC 프로젝트는 수정하지 않았다.

APK: `D:\App coding\CrowShow_m\src-tauri\gen\android\app\build\outputs\apk\x86_64\debug\app-x86_64-debug.apk`

화면 기록은 이 문서 폴더에 보존했다. 임시 검증 스크립트는 `D:\App coding\_archive\2026-10-09-crowshow-compact-presentation`로 이동했고 에뮬레이터 로그도 복사해 보관했다. 실행 중인 에뮬레이터가 원본 로그 파일을 잠그고 있어 두 로그의 원본은 프로젝트 tmp에 남아 있다.
