# CrowShow-m 1.2.9 — 너비 맞춤, PDF 기본 앱 연결, GitHub 관리

작업 날짜: 2026-10-09 / 제작: Crow Science Lab

## 변경 사항

- 첫 PDF 로딩, 슬라이드쇼 시작, 발표 이전/다음 페이지 이동, 자동 재생 페이지 이동 때 너비 맞춤과 기본 위치로 초기화한다. 화면 회전 후에도 새 화면 너비에 맞춘다.
- 하단 +/- 사이의 배율 숫자 버튼은 기존 요청대로 정확히 100%로 초기화한다. 이 버튼의 동작과 페이지 이동의 너비 맞춤은 구분한다.
- Android의 PDF 연결 프로그램 후보로 등록한다. `ACTION_VIEW`와 단일 PDF `ACTION_SEND`를 분리했고 content URI를 받는다. 다중 파일 공유는 지원 후보로 표시하지 않는다.
- 최초 실행과 실행 중 새 Intent 모두 처리한다. Android에서 URI의 읽기 권한을 사용해 앱 캐시에 읽고, PDF를 검증한 뒤 WebView에 256KB 단위로 전달한다. 최근 파일 기록과 기존 PDF 로더를 함께 사용한다. 외부 연결 PDF 한도는 256MB다.
- React 초기화 중 일회성 외부 파일 전달이 사라지지 않도록 등록 후 수신을 시작한다. 읽기 오류는 안내하고 임시 파일은 처리 후 해제한다.
- 첫 실행에 PDF 기본 앱 안내를 표시한다. 환경 설정의 ‘PDF 기본 앱 설정’에서 다시 볼 수 있으며 Android 앱 설정도 열 수 있다. 설정 위에 안내가 가려지는 중첩 모달 문제를 수정했다.
- 사용자가 파일 앱의 ‘다른 앱으로 열기 → CrowShow-m → 항상’으로 기본 앱을 선택한다. 기존 플레이어가 고정돼 있으면 그 앱의 기본 설정을 먼저 삭제하도록 설명했다. 기기별 메뉴 차이도 안내한다. Android 기본 앱을 강제로 변경하지 않는다.
- 앱 표시 이름, Tauri 제품 이름, Android 라벨을 CrowShow-m으로 통일했다. 앱 ID와 테스트 서명은 유지해 기존 설치본을 덮어 설치할 수 있다.
- README와 USER_GUIDE의 설치·업데이트·기능 현황을 갱신했다.

## 검증

- TypeScript/Vite 빌드, ESLint, 기존 회귀 검사 통과.
- ARM64 및 x86_64 Gradle 빌드 성공.
- 서로 다른 크기의 3페이지 PDF로 모바일 UI 검사 통과: 첫 외부 파일 전달, 실행 중 전달, 너비 맞춤, 확대·이동 후 이전/다음 초기화, 가로·세로 회전 후 맞춤, 100% 버튼, 최초 실행/설정 안내, 읽기 오류 표시, 안내 확인 저장.
- API 37 Android 에뮬레이터에 최종 APK 덮어 설치 후 실행 성공.
- Android PDF 연결 프로그램 조회에 Google Drive PDF 뷰어와 CrowShow-m 모두 표시됨을 확인.
- 실제 MediaStore content URI로 처음 `ACTION_VIEW`, 실행 중 `ACTION_SEND` 성공. 기본 파일 선택기를 다시 열지 않고 3페이지 PDF를 받았다. ‘페이지 맞춤’을 지정한 뒤 새 공유 수신으로 너비 맞춤이 복구되는 것도 확인했다.
- Android에서 다음/이전 이동의 너비 맞춤, 배율 숫자의 100%, 설정 위의 안내 버튼 조작을 확인. 사용자 주석 저장 데이터는 검사 전후 동일했다. 브라우저 JavaScript 오류 없음.
- 실제 화면은 이 폴더의 PNG로 보관한다. 새 기능은 독립 테스트 PDF를 사용해 검증했다. 실기기별 파일 앱의 ‘항상’ 표시 여부는 제조사와 파일 앱에 따라 다르다.

## APK

- 파일: `D:\App coding\CrowShow_m\release\android\CrowShow-m-1.2.9-arm64-test.apk`
- 앱 ID: `lab.crowscience.crowshow.debug`
- 버전: 1.2.9 / versionCode: 1002009 / 표시 이름: CrowShow-m
- ABI: arm64-v8a / Android 7.0(API 24) 이상
- 크기: 148,461,299 bytes
- SHA256: `d57264955cb73c1244d58a7ac9250584c772ed5976d1a511c2f72c2ef08bc59d`
- 서명 인증서 SHA256: `8800a992089aa80d1b52f0c4e22f00be95c8b91b6889e11f635d88f13870861a` (기존 테스트 APK와 같음)
- 테스트용 debug 서명이며 Google Play 정식 배포용 AAB는 포함하지 않는다.

증분 패키징에서 파일 크기가 289,088,731 bytes로 늘어난 원인은 APK 내부의 미사용 공간이었다. 이전 패키지와 증분 자료를 `D:\App coding\_archive\2026-10-09-crowshow-pdf-defaults-package`로 보관하고 패키지를 다시 생성해 약 140MB의 낭비를 제거했다. 소스나 기능은 같다.

## GitHub

- 저장소: https://github.com/CrowScienceLab/CrowShow-m
- 공개 범위: 비공개
- 릴리스 위치: https://github.com/CrowScienceLab/CrowShow-m/releases/tag/v1.2.9
- APK와 SHA256은 Releases 자산으로 관리한다. 빌드 결과, node_modules, 로컬 SDK 경로, 개인 서명키는 소스에 포함하지 않는다.
- 비공개 저장소 접근 권한이 있는 계정으로 로그인해야 소스와 설치 파일에 접근할 수 있다. GitHub 업로드가 앱의 자동 업데이트를 뜻하지 않는다.

## 기본 앱 안내 근거

- [Google 기본 앱 설정/해제](https://support.google.com/pixelphone/answer/6271667?hl=ko)
- [Android Intent 및 연결 필터](https://developer.android.com/guide/components/intents-filters)
- [Android 공유 파일 받기](https://developer.android.com/training/sharing/receive)

임시 검증 스크립트와 진단 로그는 작업 종료 후 `D:\App coding\_archive\2026-10-09-crowshow-pdf-defaults`에 보관한다.
