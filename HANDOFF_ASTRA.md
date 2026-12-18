> 2026-12-18 개발 기준은 [Android 2.11.0 검증 기록](docs/maintenance/2026-12-18-android-2.11/REPORT.md)이다. 설치 검증용 APK는 `release/android/CrowShow-m-v2.11.0-Android-arm64-dev.apk`이다. 2.11은 로컬 개발본이며 배포는 별도 대화에서 진행한다. 아래 2.0 이력과 구분한다.

# CrowShow-m Android 작업 인계서 · 6.3 Astra

## 시작 위치와 작업 범위

- 다음 앱 개발 대화에서 사용할 모델은 **6.3 Astra**다. 새 대화에서 모델을 선택하고 `D:\App coding\CrowShow_m`을 작업 폴더로 연다. 이 인계서는 Android 작업 기준이다.
- 시작할 때 `git status --short --branch`, `git log -5 --oneline`, `package.json`, 그리고 [ANDROID-2.0.md](ANDROID-2.0.md)를 확인한다. 추가 개발의 범위와 배포 시점은 새 대화에서 사용자가 지정한다.
- Windows PC판은 `D:\App coding\CrowShow`에 있다. 확인한 PC 작업 트리의 패키지 버전은 **2.11.0**이며, 미커밋 수정과 미추적 파일이 있다. PC 세부 사항은 그 폴더의 `HANDOFF_ASTRA.md`를 읽는다. 이번 Android 출시 기준은 **PC 2.0**이다. PC 2.1~2.11의 PPT/PPTX 및 한쇼 기능을 Android 2.0에 이식한 기록은 없다. 향후 이식 요청이 있으면 Windows 자동화에 의존하는 경로와 Android에서 가능한 경로를 먼저 비교한다.
- 웹판은 별도 범위다. 사용자가 원한 흐름은 `crowsciencelab.web.app` 안에서 자료의 **View**를 누르면 CrowShow 웹 뷰어로 열고, 내려받은 PDF는 기기의 PDF 리더에서 여는 방식이다. 이 채팅의 Android 배포에 웹 사이트 통합을 포함한 기록은 없다. 웹 현황이 필요한 경우 PC 인계서와 `D:\App coding\CrowScienceLab`의 현행 소스를 확인한다.

## 현재 릴리스와 로컬 작업 상태

| 항목 | 확인 내용 |
| --- | --- |
| 앱과 버전 | CrowShow-m Android **2.0.0**, versionCode **2000000**, APK ABI **arm64-v8a**, minSdk 24, targetSdk 37 |
| 설치 ID와 서명 | `lab.crowscience.crowshow.debug`, 기존 사용자 설치본과 동일한 인증서. 인증서 SHA-256 `8800a992089aa80d1b52f0c4e22f00be95c8b91b6889e11f635d88f13870861a`. APK는 `privateApk` 유형으로 조립하며 디버깅을 끈다. 기존 앱과의 업데이트 호환성 때문에 ID와 서명을 유지한다. |
| 소스 | 로컬 `main`과 로컬 추적 참조 `origin/main`은 `8a510d35e4bd1d52fe34dd8ce896b7822c8b810b`. 게시 시점에 원격 릴리스 대상도 같은 SHA로 확인했다. 이번 인계에서는 로컬 참조를 읽었다. |
| 로컬 APK | `release/android/CrowShow-m-v2.0.0-Android-arm64.apk`, 44,286,987바이트. SHA-256 `5640f1c2dd7db1fd19ef60dcf9a2654d7cce5942d5a7dd40127e488a091331d5`. 이번 인계에서 설치 파일을 다시 해시했다. |
| GitHub 배포 | [비공개 CrowShow-m v2.0.0 릴리스](https://github.com/CrowScienceLab/CrowShow-m/releases/tag/v2.0.0). ARM64 APK와 `SHA256SUMS-v2.0.0.txt`를 게시했고 서버의 APK 해시와 로컬 파일이 일치했다. |
| 링크 배포 | [Google Drive ARM64 APK](https://drive.google.com/file/d/160-du1QYPKihv0kuuc4eEwYozTFhfRw7/view). APK 파일 한 개를 올리고 **링크가 있는 모든 사용자 · 뷰어** 적용을 Drive 화면에서 확인했다. GitHub 저장소는 비공개 상태로 운영한다. Google Play 등록이나 자동 업데이트 연동 기록은 없다. |
| 로컬 변경 | 폴더 정리 후 `.gitignore`, `ANDROID-2.0.md`, `HANDOFF.md`, `NEXT_CHAT_PROMPT.md`, `scripts/android-private-apk.ps1`에 미커밋 변경이 있다. `docs/maintenance/2026-11-24-android-2.0/`의 검증 자료와 이 인계서도 로컬 자료다. 기존 파일을 보존한 상태에서 다음 작업을 시작한다. |

## 개발 이력과 회귀 기준

- 초기 Android 작업에서 PC판과 저장소를 분리했다. Android Studio의 빌드 실행 경로와 ABI 혼선을 바로잡아 x86_64 에뮬레이터용과 ARM64 실기기용 설치본을 구분했다. v2.0.0 배포 파일은 ARM64다.
- 모바일 UI에서 가로·세로 회전, 시스템 바 및 키보드 여백, 좁은 화면에서 상단 메뉴 가로 스크롤, 세로 모드의 슬라이드 목록 접기, 발표 하단 도구 자동 숨김을 다뤘다. 도구별 팝업은 터치 위치에 가깝게 표시하고, 사용하지 않는 다른 도구 탭이나 공용 팔레트 진입점을 재도입할 필요가 있는지 변경 전에 확인한다.
- 편집과 발표에서 슬라이드 안쪽 두 손가락 확대·축소를 지원하고, 발표의 두 손가락 좌우 이동과 펜 우선 입력을 처리한다. 슬라이드 영역만 확대되며 페이지 맞춤 상태에서 도구바가 나타나도 슬라이드 크기를 유지한다. 발표 중 페이지 이동은 **너비 맞춤과 기본 위치**로 복귀한다. 확대 버튼 사이의 숫자를 눌러 기준 배율로 돌아가는 동작은 별도 검증 대상이다. PC 최신판의 기본 배율과 혼동하지 않는다.
- v1.5에서 사용자가 휴대폰 설치 및 정상 작동을 확인했다. PC 1.5의 12종 도형, 객체 회전·좌우/상하 반사, 대량 필기, PDF 페이지 편집, 노트·프로젝트 교환, 인쇄 및 청중 화면 기능을 옮긴 기록은 [1.5 기능 대응표](PC_1_5_ANDROID_PARITY.md)와 [기존 인계서](HANDOFF.md)에 있다. `.crowshow`와 `.crownotebook` 호환성과 기존 필기·노트 복원을 유지한다.
- v2.0은 PC 1.6의 시작 화면과 독립 노트, Notebook 도구와 배경을 반영했다. PC 2.0과 같은 패치의 rhwp 0.9.1로 HWP/HWPX를 기기 안에서 PDF로 변환한다. 조판 검사 경고, 검사에 통과한 변환본 캐시, 새로 변환, 캐시 비우기, A4 PDF 저장을 제공한다. 조판 경고에서 원본과 대조하거나 한컴 PDF를 선택할 수 있다.
- Android 파일 선택기에서 HWPX나 CrowShow 전용 확장자가 비활성화되는 문제를 해결하기 위해 해당 선택기의 MIME 필터를 완화하고 앱에서 파일 형식을 점검한다. Android Tauri IPC는 JSON으로 제한된 크기의 조각을 주고받는다. WebView 이동과 하위 프레임, 임시 파일 접근, 문서 크기와 변환 시간을 제한한다. 파일 앱 진입은 Android의 콘텐츠 URI 권한을 사용한다.

## 코드와 자료 위치

| 작업 | 먼저 확인할 곳 |
| --- | --- |
| 문서 진입, 필기 및 발표 상태 | [App.tsx](src/App.tsx), [PDF 배율](src/pdf/pdfViewport.ts), [모바일 스타일](src/styles/mobile.css) |
| 터치와 펜, 필기 저장 | [터치 입력](src/input/useTouchSurface.ts), [제스처](src/input/touchGesture.ts), [필기 상태](src/annotations/annotationStore.ts), [필기 저장](src/utils/inkStorage.ts) |
| Android 문서 인텐트, 저장, 인쇄·청중 화면 | [Android 브리지](src/utils/androidPdfBridge.ts), `src-tauri/gen/android/app/src/main/java/lab/crowscience/crowshow/`의 `MainActivity.kt`, `AndroidPdfInbox.kt`, `AndroidOutput.kt` |
| HWP 변환과 캐시 | [프런트엔드 IPC](src/utils/desktopBridge.ts), [Rust 변환](src-tauri/src/hwp_conversion.rs), [캐시](src-tauri/src/hwp_cache.rs), [조판 패치](scripts/patches/rhwp-0.9.1-column-layout.patch) |
| 노트 및 프로젝트 호환 | [Notebook UI](src/components/NotebookPanel.tsx), [노트 파일](src/utils/notebookFile.ts), [프로젝트 검증](src/utils/projectValidation.ts) |
| 패키징과 오프라인 빌드 | [개인용 빌드](scripts/android-private-apk.ps1), [네이티브 빌드](scripts/android-native-build.ps1), [Tauri 설정](src-tauri/tauri.conf.json) |
| 증빙과 이력 | [2.0 작업 기록](ANDROID-2.0.md), `docs/maintenance/2026-11-24-android-2.0/`의 화면·Gradle 로그·A4 결과 PDF, `docs/maintenance/2026-11-10-android-1.5-release/`의 1.5 배포·정리 기록 |

## 재빌드와 검증

Windows PowerShell에서 모바일 프로젝트를 연다. 이 PC의 Android SDK 경로는 `C:\Android\Sdk`였다. JDK, Android SDK/NDK, ARM64 Rust 타깃, Node와 npm 잠금 파일을 확인한다. 패치된 rhwp 소스는 `vendor/rhwp`에 보관하며 부모 Git 저장소에서 제외한다. 현재 로컬 rhwp 커밋 `981ce66b4183b13c1a3b5907e04a8969c8c42034`와 조판 패치 적용 여부를 확인했다. 새 clone이나 새 PC에서는 이 로컬 의존성을 준비해야 한다.

```powershell
Set-Location -LiteralPath 'D:\App coding\CrowShow_m'
npm.cmd run lint
npm.cmd test
npm.cmd run build
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/android-private-apk.ps1
```

패키징은 프로젝트 내부 `vendor/rhwp`를 기본으로 사용한다. 다른 소스 사본은 `-RhwpSource`로 지정할 수 있다. 해당 환경에 필요한 캐시가 있다면 `-Offline`을 사용할 수 있으며, 2.0 조립 당시 오프라인 캐시에 없었던 Gradle Android Lint 작업을 생략한다. ARM64 산출물은 Android Gradle의 `app/build/outputs/apk/arm64/privateApk` 아래에서 확인하고, 배포할 때 APK 서명·버전·ABI·SHA-256을 대조한다.

- 2.0에서 TypeScript/Vite 빌드, Oxlint, 기존 모바일 회귀 검사와 Kotlin 컴파일을 통과했다. API 37 에뮬레이터에서 기존 앱 위에 업데이트 설치했고 최근 문서 목록 유지, HWP 열기, HWPX 조판 경고와 변환본 열기, 두 페이지 A4 저장 결과(각 595×841 pt)를 확인했다.
- 2.0은 실물 휴대폰·태블릿에서 모든 펜·제스처·회전 조합을 검증한 상태는 아니다. 일부 HWP 특수 수식 기호가 네모로 표시된다. Windows의 사용자 글꼴과 Android 기기 글꼴에 따라 조판이 다를 수 있다. 수식 정확도가 중요한 자료의 대체 경로는 한컴에서 저장한 PDF다.
- 폴더 정리 후 스크립트 문법, 로컬 변환기의 Cargo 메타데이터, 보존한 APK의 해시를 확인했다. 이번 인계 작업은 문서 갱신이며 전체 APK 재빌드는 하지 않았다.

## 자료 정리 원칙

개발 소스, 빌드 임시 작업, 검증 기록은 모바일 프로젝트 아래에서 관리한다. 이전에 `C:\Users\user\.codex\visualizations`에 생성했던 CrowShow-m 2.0 사본과 캐시는 이미 제거했고 C 드라이브 공간 약 5.7 GB를 회수했다. 그 상위에는 다른 자료가 있다. SDK/NDK, 서명키와 원본 또는 이전 버전 설치 파일은 다음 정리 대상과 구별한다. 새 대화에는 [시작 문구](NEXT_CHAT_PROMPT.md)를 사용한다.
