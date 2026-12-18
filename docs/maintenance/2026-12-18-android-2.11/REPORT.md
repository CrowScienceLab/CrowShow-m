# CrowShow-m 2.11.0 개발 검증 기록

2026-12-18 KST · Android 기준 커밋 8a510d3 이후 로컬 작업. CrowShow_mobile02의 2.0 작업 기록, HANDOFF_ASTRA.md 및 PC 2.11 RC1 검증 보고서와 대조했다. 배포, 서명키 변경, 원격 저장소 갱신은 수행하지 않았다.

## 적용 사항

- Android 파일 선택과 VIEW·SEND에 PPT·PPTX 읽기를 추가했다. 확장자가 없는 PowerPoint MIME 공유도 처리한다. Web-PPT 0.8.0과 fflate를 포함하고 렌더링 결과를 이미지로 표시한다. 원본 크기 상한은 64 MiB다. 정적 열람용으로 애니메이션·편집·Windows 한쇼 비교는 지원하지 않는다.
- PDF는 256 MiB까지 허용한다. 저장 필기와 노트의 모든 책을 먼저 검증하고 문제가 있으면 교체를 중단한다. 읽는 시점에 필기를 다시 저장하지 않으며 웹 청중 창은 메모리만 사용한다. 이미 손상된 데이터는 복구하지 않는다.
- PPT 닫기 후 PDF 크기 관찰을 다시 연결하고 HWP 경고창이 가려지지 않도록 했다. Android 청중 화면이 열려 있으면 PPT 이미지를 전송한다. Android 시스템 바 여백은 네이티브에서 한 번만 적용한다.
- 320px에서 모바일 시작 화면 너비가 357px, 320·360·568px에서 환경 설정 내용이 614px로 넘쳤다. PC 웹 UI에서도 설정 내용이 545px로 넘쳐 두 프로젝트의 그리드·줄바꿈·세로 스크롤을 조정했다. PC 수정은 src/styles/v16.css에만 적용했다. 기존 PC 2.11 RC1 패키지에는 이 수정이 들어 있지 않다.

## 검사 범위

- 모바일 npm run lint, npm test, npm run build 통과. npm audit에서 알려진 취약점 0건. PC lint·build와 기존 CJS 회귀 검사 11개 통과.
- Windows Chrome에서 320×568, 360×800, 568×320, 800×1280, 1280×800, 1366×768 크기로 모바일 시작·설정·PPT·PDF·노트의 주요 컨테이너 및 PC 시작·설정 영역을 측정했다. 수정 후 검사 대상의 가로 넘침이 없고 설정창 위아래가 화면 안에 들어온다. 좁은 화면의 PDF 도구 모음은 기존 가로 스크롤을 유지한다.
- scripts/mobile-layout.cjs는 별도 Playwright 환경에서 빌드 후 실행한다. CHROME_PATH로 Chrome 실행 파일을 지정하고 두 개 이상의 슬라이드가 있는 PPT, PPTX 경로를 인자로 전달할 수 있다. legacy.ppt 5장과 sample.pptx 10장 전체를 이미지로 디코딩했다. 원본과 시각적으로 동일한지까지 보장하지 않는다.
- API 37 읽기 전용 에뮬레이터에서 2.0 위에 2.11을 설치하고 최근 항목 3개가 유지되는지 확인했다. 기존 PDF를 다시 열어 저장된 필기와 가로 회전을 확인했다. 이후 2.11 수정본도 같은 에뮬레이터에 덮어 설치했다.
- Windows의 서로 다른 드라이브에 있는 Cargo와 프로젝트 사이에서 Kotlin 증분 캐시 오류가 발생해 해당 환경의 빌드 스크립트에서 증분 컴파일을 끈다. Google Maven 연결 실패 후 재시도했다. Vite 대형 청크, Gradle 기존 DSL, rhwp-zune-jpeg의 macro_use 경고는 남는다.

## 추가 확인 범위

실물 휴대폰·태블릿의 펜과 손바닥 방지, HDMI 청중 화면, 인쇄, 구형 Android WebView와 대용량 문서 메모리 사용량은 별도 확인이 필요하다. 2.0에서 기록한 HWP 특수 수식 글꼴 문제는 이번 변경으로 해결되지 않았다. 2.11 에뮬레이터에서 HWP 및 HWPX 시험 파일을 각각 열어 한글 본문과 표가 표시되는 것을 확인했다.

## 최종 APK

- 로컬 파일은 release/android/CrowShow-m-v2.11.0-Android-arm64-dev.apk이다. 버전 코드 2011000, 앱 ID lab.crowscience.crowshow.debug, API 24~37 기준, arm64-v8a. apksigner로 기존 2.0과 같은 인증서를 확인했다. APK 해시와 서명 정보는 [apk.txt](apk.txt)에 있다.
- Android 37의 첫 방향키가 초점 이동에 소비되는 문제를 수정했다. PPT 미리보기에서만 네이티브 방향키를 처리한다. 마지막 APK를 덮어 설치한 직후 콘텐츠 URI로 PPTX를 열어 첫 오른쪽 키로 1→2장, 가로 회전 후 스와이프로 2→3장, 뒤로 가기로 시작 화면 복귀를 확인했다. 마지막 Kotlin 수정 후 Gradle lintVital과 APK 조립이 통과했다.
- [세로 화면](androidNext.png), [가로 화면](finalSwipe.png), [설정](settingsDevice.png), [브라우저 검사](layout.txt), [Gradle 결과](gradle.txt)를 보존했다. 로컬 임시 자료는 D:\App coding\_archive\CrowShow-m-2026-12-18-211-qa에 보관한다.
