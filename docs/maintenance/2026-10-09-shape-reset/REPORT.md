# CrowShow 모바일 1.2.8 작업 및 검증

날짜: 2026-10-09 / 제작: Crow Science Lab

## 반영 사항

- 슬라이드쇼 진입과 이전/다음 페이지 이동(자동 재생 포함) 시 배율을 정확히 100%로, 이동 위치를 기본 위치로 초기화한다. 같은 페이지에서 100% 버튼을 눌러도 이동 위치가 초기화된다.
- 슬라이드쇼 하단 +/- 사이의 배율 숫자를 누르면 정확히 100%로 돌아간다. 페이지 맞춤과 100%는 서로 다른 배율이다. 큰 PDF는 100%에서 화면보다 클 수 있다.
- 도형을 왼쪽/위쪽으로 그리면 좌우/상하 반전된다. 선택한 도형의 초록 모서리 손잡이는 회전, 파란 변 가운데 손잡이는 크기 조절이며 반대편 변을 넘기면 반전된다. 별도 좌우/상하 반전 버튼도 추가했다.
- 회전한 도형의 선택 판정과 변 크기 조절 위치를 수정했다. 회전 중 크기 조절 시 반대편 변은 고정된다. 실행 취소와 주석 PDF 출력에도 변환이 반영된다.
- Android 앱 아이콘은 PC 버전의 파란 프레임/까마귀/PDF/재생 버튼 자산과 같게 적용했다. 모든 밀도별 아이콘, 원형 아이콘, 적응형 아이콘에 반영했다.
- 환경 설정의 빠른 사용법을 새 동작에 맞게 갱신했다.

PC 아이콘 원본: `D:\App coding\CrowShow\docs\assets\crowshow-desktop-shortcut-icon-source.png`.
Android 자산 원본: `D:\App coding\CrowShow\src-tauri\icons\android`.

## 검증

- TypeScript 및 Vite 빌드, ESLint, 회귀 테스트 통과.
- ARM64 및 x86_64 Android Gradle APK 빌드 성공.
- API 37 에뮬레이터에 1.2.8 x86_64 APK 덮어 설치 및 실행 성공. 실제 Android WebView에서 확대 후 배율 숫자 클릭 시 100%와 스크롤 0 확인. 사용자 주석 저장 데이터가 검증 전후 동일함을 확인했다. `android-100.png`에 실제 화면을 보존했다.
- PC Android 아이콘 자산 17개와 모바일 자산의 SHA256을 비교해 모두 일치했다.
- 터치 환경의 독립된 3페이지 PDF로 실제 UI 검증: 확대 후 숫자 클릭, 확대/축소 후 다음/이전 페이지 이동 시 정확히 100% 및 스크롤 0 확인.
- 까마귀/체크 도형 반전 렌더를 정상 도형의 좌우/상하 반전 픽셀과 비교해 통과.
- 실제 선택 UI의 모서리 90도 회전, 변을 반대편으로 넘기는 반전, 좌우/상하 버튼, 3페이지 주석 PDF 출력 통과. 브라우저 JavaScript 오류 없음.
- 수학 회귀 검증: 이미 반전된 도형 크기 조절, 회전된 도형의 고정 변, 기존 선택 범위 밖의 회전 도형 선택 판정.
- 이미지와 `reflected.pdf`는 이 보고서 폴더에 보존한다. 독립된 테스트 문서로 생성한 자료이며 사용자 PDF를 편집하지 않았다.

## 설치 파일

- 파일: `D:\App coding\CrowShow_m\release\android\CrowShow-1.2.8-arm64-test.apk`
- 앱 ID: `lab.crowscience.crowshow.debug`
- 버전: 1.2.8 / versionCode: 1002008
- 지원: arm64-v8a / Android 7.0(API 24) 이상
- SHA256: `289D9383F162E1CB4DC2A6A1139FF288DA22484E73F6F73750FC35F345562EDE`
- 서명 인증서 SHA256: `8800a992089aa80d1b52f0c4e22f00be95c8b91b6889e11f635d88f13870861a`
- 기존 테스트 APK와 같은 서명으로 덮어 설치할 수 있다. 일반 배포용 서명이 아닌 테스트용 debug 서명이다.

## Android 파일 불러오기 구현 제안 (이번 수정의 구현 범위 아님)

1. 우선순위: 파일 앱에서 PDF → 다른 앱으로 열기 또는 공유 → CrowShow. `ACTION_VIEW`/`ACTION_SEND`의 content URI와 읽기 권한을 받아 PDF를 연다. 기존 Manifest에 PDF 필터는 있지만 Activity의 URI 전달/로딩 처리는 별도로 완성해야 한다.
2. 분할 화면 드롭: 파일 앱과 CrowShow를 나란히 열고 PDF를 CrowShow 화면에 끌어놓는다. 제공 앱이 앱 간 드래그와 URI 읽기 권한을 제공해야 한다. CrowShow는 드롭 이벤트에서 권한을 받아 URI 내용을 읽는다.
3. 클립보드: 파일 앱이 읽을 수 있는 URI를 시스템 클립보드에 넣어준 경우만 PDF 붙여넣기를 지원할 수 있다. 파일 앱 내부의 복사 작업이나 파일 경로 문자열만으로는 다른 앱의 읽기 권한이 생기지 않는다.
4. 홈 화면 앱 아이콘에 드롭: 아이콘의 드롭 동작은 런처가 제어하므로 CrowShow만으로 모든 기기에서 보장하기 어렵다. 일반적인 입력 방식으로 권하지 않는다.

공통 처리 흐름: Intent/드롭/붙여넣기에서 URI 수신 → ContentResolver로 PDF 내용을 읽고 앱 캐시에 복사 → 앱 준비 완료 후 기존 PDF 로더로 전달 → 최근 문서 기록. 앱 최초 실행과 실행 중 새 Intent를 모두 처리하고, WebView가 준비되기 전 수신된 파일은 대기시킨다. 분할 화면과 붙여넣기도 같은 로딩 경로를 재사용한다.

근거:
- [Android Intent와 Intent Filter](https://developer.android.com/guide/components/intents-filters)
- [Android 멀티 윈도우 드래그 앤 드롭](https://developer.android.com/develop/ui/views/touch-and-input/drag-drop/multi-window)
- [Android 복사와 붙여넣기](https://developer.android.com/develop/ui/views/touch-and-input/copy-paste)
