# CrowShow-m

현재 배포 버전은 **CrowShow-m 1.5.0 (Android)**입니다. 2026-11-10 사용자 모바일 테스트에서 정상 작동을 확인했습니다.

휴대폰·태블릿 설치 파일: `release/android/CrowShow-m-v1.5.0-Android-arm64.apk`

에뮬레이터 전용: `release/android/CrowShow-m-v1.5.0-Android-x86_64-emulator.apk`

[1.5.0 릴리스](https://github.com/CrowScienceLab/CrowShow-m/releases/tag/v1.5.0) · [새 채팅 인계서](HANDOFF.md) · [다음 채팅 시작 문구](NEXT_CHAT_PROMPT.md)

[기능 비교표 및 실기기 확인 순서](PC_1_5_ANDROID_PARITY.md) · [검증 내역](docs/maintenance/2026-11-10-android-1.5/REPORT.md)

CrowShow의 Android 모바일판 전용 프로젝트입니다. PDF 수업 자료를 기기 안에서 열고
슬라이드처럼 넘기며 필기·발표 도구를 사용할 수 있도록 개발합니다.

Windows PC판은 `D:\App coding\CrowShow`에서 별도로 관리합니다.

기존에 게시된 소스와 테스트 APK는 [비공개 GitHub 저장소](https://github.com/CrowScienceLab/CrowShow-m)에서 관리합니다.
APK는 [Releases](https://github.com/CrowScienceLab/CrowShow-m/releases)에서 받습니다. 비공개 저장소이므로 로그인과 저장소 접근 권한이 필요합니다.

## 빠른 시작

```powershell
cd "D:\App coding\CrowShow_m"
npm.cmd install
npm.cmd run android:build:debug
```

에뮬레이터용 APK:

```text
src-tauri\gen\android\app\build\outputs\apk\x86_64\debug\app-x86_64-debug.apk
```

## 개발 문서

- [모바일 개발 순서](MOBILE_DEVELOPMENT.md)
- [개발 및 빌드](DEVELOPMENT.md)
- [기능 현황](FEATURES.md)
- [사용 안내](USER_GUIDE.md)
- [아키텍처](ARCHITECTURE.md)
- [초기 환경 검증](docs/maintenance/2026-09-29-mobile-bootstrap/REPORT.md)
- [PC 개발3 안정화 이식·모바일 검증](docs/maintenance/2026-10-09-pc-stability-port/REPORT.md)

## 현재 상태

- PC 1.5의 문서·필기·Notebook·페이지 편집·인쇄·테마·도움말·비동기 저장 이식
- 두 손가락 확대/이동/발표 넘김, 펜 우선·펜 전용, 한글 입력과 키보드 안전 여백
- Android PDF 연결, 저장 선택기, 노트 저장 위치 기억, 시스템 인쇄, 확장 디스플레이 출력
- 3,000획 노트의 저장·재실행 복원, 브라우저 UI 및 API 37 에뮬레이터 검증
- PC 원본과 배포본은 수정하지 않음
- 사용자 실기기 정상 작동 확인 후 비공개 GitHub에 소스와 1.5.0 APK 등록
- Google Play에는 등록하지 않았으며 자동 업데이트 기능을 추가하지 않음

앱 ID와 기존 테스트 서명은 유지합니다. 기존 앱을 삭제하지 않고 APK를 덮어 설치합니다.
Google Drive 제공자·실물 프린터·실제 HDMI/무선 확장·펜 장치별 검증 범위는 비교표를 확인하세요.
GitHub 게시만으로 자동 업데이트되지는 않으며 Google Play 정식 서명/AAB 배포는 이번 작업 범위에 포함하지 않습니다.
