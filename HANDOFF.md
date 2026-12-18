> 2026-12-18 개발 기준은 [Android 2.11.0 검증 기록](docs/maintenance/2026-12-18-android-2.11/REPORT.md)이다. 설치 검증용 APK는 `release/android/CrowShow-m-v2.11.0-Android-arm64-dev.apk`이다. 2.11은 로컬 개발본이며 배포는 별도 대화에서 진행한다. 아래 2.0 이력과 구분한다.

# CrowShow-m Android — 현재 작업 기준

- 최신 Android 릴리스는 2.0.0이며 소스 커밋은 `8a510d3`이다. 작업 경로는 `D:\App coding\CrowShow_m`이다.
- 빌드와 실기기 검증 제한은 [ANDROID-2.0.md](ANDROID-2.0.md)에, 테스트 증거는 `docs/maintenance/2026-11-24-android-2.0`에 있다. 설치 APK는 `release/android`에 있다.
- GitHub 저장소는 비공개다. [v2.0.0 릴리스](https://github.com/CrowScienceLab/CrowShow-m/releases/tag/v2.0.0)와 [Google Drive APK](https://drive.google.com/file/d/160-du1QYPKihv0kuuc4eEwYozTFhfRw7/view)를 구분한다.
- Android 변환기 소스는 `vendor/rhwp`의 로컬 의존성이다. PC 소스와 Codex 임시 작업 폴더에 의존하지 않는다.

---

아래 내용은 2026-11-10 Android 1.5.0 배포 당시의 기록이다. 당시 보류된 문서 커밋은 v2.0.0 소스와 함께 GitHub에 올라갔다.

# CrowShow-m Android — 새 채팅 인계서

기준일: 2026-11-10 (한국 시간). 이 문서와 최신 사용자 확인을 개발 당시의 ‘업로드 보류’ 기록보다 우선하여 현재 상태를 파악한다.

## 현재 결론

- 제품 이름: **CrowShow-m**. 플랫폼: **Android**. 배포 버전: **1.5.0**, versionCode **1005000**.
- 2026-11-10 사용자가 직접 모바일에 설치·테스트한 후 **‘정상 작동함’**을 확인했고, 이름·버전 확정과 GitHub 등록을 요청했다. 휴대폰 모델/OS와 개별 주변장치 시험 범위는 전달받지 않았다.
- 현행 Android 프로젝트는 `D:\App coding\CrowShow_m` 한 곳이다. PC판은 `D:\App coding\CrowShow`다. PC 채팅 이름은 **CrowShow_PC 개발3**이며 CrowEyes는 과거 사용자의 말실수였다.
- PC 1.5 공통 기능을 Android에 이식했다. PC 소스와 배포본을 변경하지 않았다.
- 저장소: **비공개** `https://github.com/CrowScienceLab/CrowShow-m`.
- 릴리스: `https://github.com/CrowScienceLab/CrowShow-m/releases/tag/v1.5.0`.
- Google Play에는 등록하지 않았다. GitHub 게시만으로 자동 업데이트되지는 않는다.
- 소스·화면 증거는 Git에 보존한다. 최종 APK는 `release/android`와 GitHub Releases에 보존한다. 실제 게시 증거/해시는 아래 배포 보고서의 JSON을 확인한다.
- 게시 검증 완료: v1.5.0은 최신 정식 릴리스이며 저장소 비공개·세 자산 업로드·서버 SHA256 일치를 확인했다. 배포 태그의 소스 커밋은 `aca45c9642b260d6e39836b6031d9e8f376f3234`다. 이후 게시 증거/인계 문서 커밋이 추가될 수 있다.

## 이름·설치 파일·서명

| 구분 | 값 |
|---|---|
| 앱 표시 이름 / Tauri productName | CrowShow-m |
| package.json name | crowshow-m |
| package.json / Cargo / tauri.conf version | 1.5.0 |
| Android versionCode | 1005000 |
| 설치되는 앱 ID | lab.crowscience.crowshow.debug |
| Java/Kotlin namespace | lab.crowscience.crowshow |
| 휴대폰·태블릿 APK | CrowShow-m-v1.5.0-Android-arm64.apk |
| PC 에뮬레이터 전용 APK | CrowShow-m-v1.5.0-Android-x86_64-emulator.apk |
| 최소/타깃 API | 24 / 37 |
| 서명 인증서 SHA256 | 8800a992089aa80d1b52f0c4e22f00be95c8b91b6889e11f635d88f13870861a |

현재는 기존 사용자 설치본과 같은 **debug 서명/APK ID를 유지하는 GitHub 배포**다. 이름을 정리한다고 식별자·debug suffix·keystore를 바꾸면 기존 앱의 업데이트가 아니라 별도 설치가 될 수 있다. 키와 사용자 앱 데이터를 삭제하지 않는다. Google Play 정식 서명/AAB 전환은 별도 계획이 필요하다.

사용자가 정상 동작을 확인한 원본은 `CrowShow-m-1.5.0-arm64-review.apk`, SHA256 `8ffde1d5fb05c09e83bbea6bd935ae7c043da92ec73b86f3814423b20ca13267`이었다. 이후 기능 로직을 바꾸지 않고 네 곳의 앱 이름/버전을 package.json의 1.5.0으로 통일하고 도움말의 보류 문구를 수정해 배포 파일을 만들었다. 따라서 최종 APK 해시는 위 원본과 다르다. 최종 값은 `docs/maintenance/2026-11-10-android-1.5-release/APK-METADATA.json`에 있다.

## 작업 역사와 주요 커밋

- PC와 모바일을 분리하여 PC는 CrowShow, Android는 CrowShow_m에서 관리했다.
- Android Studio/SDK/NDK/Rust를 준비하고 x86_64 에뮬레이터와 ARM64 실기기용 빌드를 구분했다. 과거 ‘armeabi-v7a만 지원’ 경고는 잘못된 ABI의 APK를 에뮬레이터에 설치하려던 문제였다.
- 초기 모바일에서 메뉴/포인터 간섭, 색상·두께·텍스트 입력, 회전 후 UI, 설정 겹침, 세로 목록, 발표 메뉴 크기·숨김과 배율 변경 문제를 수정했다.
- 1.2.6: 도구별 작은 서브 메뉴, 사용자 색상, 텍스트 서식, 체크 도형/까마귀 얼굴 등을 개선했다.
- 1.2.7 `d24c9ca`: 슬라이드 안쪽 핀치, 두 손가락 발표 넘김, 펜 우선·펜 전용, 문서 영역만 확대, 사용 안내.
- 1.2.8 `228bb62`: 발표 100% 초기화, 도형 회전/반전, PC와 같은 앱 아이콘.
- 1.2.9 `8967300`: 기본 너비 복귀, Android PDF 연결/열기/공유, 기본 PDF 앱 안내, CrowShow-m 명칭. 비공개 저장소와 v1.2.9 릴리스를 만들었다.
- PC 1.5 기준 소스: PC HEAD `fca9729a9260f26f44f2406081dceea7f11f954c`. PC 1.5 배포 완료는 사용자 확인 사항이다. 과거 PC 문서의 Store 업로드 대기 기록을 보고 재제출하지 않는다.
- Android 1.5 핵심 이식: `b81d6fe`. 당시에는 사용자 확인용으로 업로드를 보류했다.
- 최신 사용자 모바일 확인 후 1.5.0 표기·배포 파일명을 정리하고 GitHub 게시와 디스크 정리를 진행했다. 최신 커밋과 릴리스 태그는 로컬 Git 및 게시 증거 JSON으로 확인한다.

## 1.5의 기능과 중요한 동작

- PDF 발표, 썸네일, 전환 효과/전환음, 자동 재생, 타이머, 발표자 메모, 별도 청중 화면.
- 공통 하단 도구: 선택, 올가미, 펜, 형광펜, 텍스트, 12종 도형, 지우개, 레이저, 색상, 두께. 편집·발표·Notebook이 같은 도구를 사용한다.
- 12종 도형: 사각형/원/삼각형/직선/점선/화살표/별/하트/스마일/말풍선/코스모스/포스트잇. 메뉴에서 빠진 이전 도형의 저장 형식/렌더링은 함부로 삭제하지 않는다.
- 8개 크기 핸들: 변은 너비/높이만, 모서리는 자유 크기. 위 원형 핸들 자유 회전, 숫자 각도 입력, 복사·반전·색 변경. Shift 없이 쓸 수 있는 터치용 비율 유지 체크박스도 있다.
- **1.5에서는 PDF와 노트의 너비 맞춤이 100%**다. 1.2.9의 PDF 포인트 기준 실제 크기 100%와 혼동하지 않는다. 숫자 클릭/0은 너비 기준 100%, +/-는 정해진 단계를 거쳐 100%를 경유한다. 기존 모바일 요청대로 발표 페이지 이동 시 기본 너비로 돌아간다.
- 두 손가락으로 PDF/노트 확대·축소, 편집에서 이동, 발표에서 좌우 넘김. 두 번째 손가락이 들어오면 임시 필기나 부분 지우기를 취소한다. 앱 전체와 메뉴를 확대하지 않는다.
- 펜 접촉 중 손 입력 억제와 펜 전용 옵션. 일반 정전식 펜은 손가락과 구별할 수 없다.
- 텍스트 한글 조합을 보호한다. Android Enter는 줄바꿈, 완료 버튼으로 저장한다. 가로 키보드가 뜰 때 입력창을 확대 페이지 밖의 고정 레이어에 배치해 완료 버튼이 보이게 했다.
- 세로 화면은 목록을 접고 시작한다. 상/하단 메뉴와 노트 메뉴는 가로 스크롤, 발표 메뉴는 크기를 바꾸지 않는 자동 숨김 오버레이다.
- Notebook: 여러 노트/페이지, 무지·줄·모눈·점·코넬·스프링, 배경색, 1/2페이지, 이미지·링크·PDF 가져오기, .crownotebook 원본과 노트 PDF.
- PDF 페이지 삽입/복사/회전/삭제, 순서 변경(드래그 및 앞/뒤 버튼), 본문·필기 PDF 저장, .crowshow 프로젝트.
- 인쇄: 범위·한 면 장수·방향·필기 → Android PrintManager.
- Dark/Light/Pink/Blue 테마와 상세 도움말. PC에서 제거된 스포트라이트·차임벨/폭탄 도구 등을 누락으로 오해해 복원하지 않는다. 전환음 chime은 별개다.
- 이전 모바일 체크 표시/까마귀 얼굴/방향 반전/외곽선·그림자 표시를 보존했다.

## Android 연결과 한계

- MainActivity의 ACTION_VIEW/ACTION_SEND + AndroidPdfInbox가 content URI/권한을 받아 PDF를 검증하고 캐시에 복사한 뒤 256KB씩 전달한다. 외부 PDF 한도 256MB. 최초 실행/실행 중 열기 모두 처리한다.
- raw 외부 파일 경로를 자기 FileProvider URI로 포장해도 scoped storage 권한은 생기지 않는다. 검증은 실제 MediaStore/문서 제공자의 읽기 권한 URI로 했다. 광범위 저장소 권한으로 우회하지 않는다.
- PDF 기본 앱은 파일 앱 → 다른 앱으로 열기 → CrowShow-m → 항상. 기존 플레이어 고정 시 그 앱의 기본 설정을 삭제한다. 기기별 메뉴 차이를 안내한다. 앱이 기본값을 강제 변경하지 않는다.
- 모든 내보내기는 saveBlob → Android SAF로 연결한다. .crowshow/.crownotebook은 octet-stream으로 보내 불필요한 .json 확장자가 붙지 않게 했다.
- 노트 저장 시 지속 URI 권한과 저장 위치를 기억한다. 일반 저장은 같은 파일 갱신, 다른 이름 저장은 선택기를 연다. 취소는 저장 성공으로 보고하지 않는다. 권한이 사라지면 위치를 다시 선택한다.
- Drive는 Android 파일 선택기의 Google Drive 제공자 경로다. Windows의 PC용 Drive 동기화 폴더 API와 다르다. 실제 로그인·클라우드 업로드 완료는 별도 확인 범위다.
- 외부 화면은 Android Presentation 지원 확장 디스플레이가 있어야 한다. PDF/완료된 필기 프레임을 출력하며 연결이 해제되면 추가 생성을 중단한다. 단순 미러링과 별도 청중 화면을 구분한다.
- Windows 전용 명령/Store 업데이트는 Android에서 호출하지 않는다.

## 핵심 파일

| 파일 | 역할 |
|---|---|
| src/App.tsx | PDF·발표·노트·프로젝트·페이지 편집 연결 |
| src/components/ToolDock.tsx / NotebookPanel.tsx | 공통 도구와 노트 UI/저장 |
| src/components/MobileTextEditor.tsx / styles/mobile.css | 작은 화면·키보드·메뉴 오버레이 |
| src/annotations/annotationCanvas.tsx / geometry.ts | 필기·선택·변환·취소 |
| src/annotations/annotationStore.ts / utils/inkStorage.ts | 데이터 공유 undo, IndexedDB 비동기 저장 |
| src/input/useTouchSurface.ts / touchGesture.ts | 핀치·이동·넘김·펜 우선 |
| src/utils/androidPdfBridge.ts / saveBlob.ts / download.ts | Android 수신·저장 |
| src/utils/desktopBridge.ts | 데스크톱 호출 차단, 노트 파일/Drive·외부 링크 분기 |
| src/utils/androidAudience.ts | 외부 발표 프레임 큐 |
| src/utils/pdfEditing.ts / notebookFile.ts / projectValidation.ts | 파일 형식·페이지 편집 |
| src-tauri/gen/android/app/src/main/java/lab/crowscience/crowshow | MainActivity / AndroidPdfInbox / AndroidOutput |
| scripts/prepare-pdf-assets.mjs | 오프라인 PDF CJK/표준 폰트/WASM/ICC 리소스 |
| scripts/android-native-build.ps1 | NDK·Rust·Node 경로와 JNI 라이브러리 생성 |

기존 localStorage 필기는 IndexedDB로 이전하고 원본 문자열을 `legacy/` 키에 백업한다. 구버전 앱은 새 저장소를 읽지 못할 수 있으므로 되돌리기 전에 파일로 내보낸다. 앱 데이터/디버그 키 삭제는 정리 대상이 아니다.

## 환경과 재빌드

- Android Studio JBR: `C:\Program Files\Android\Android Studio\jbr`.
- SDK: `C:\Android\Sdk`. 프로젝트 빌드는 SDK 37, minSdk 24를 사용한다.
- Rust/NDK/Node는 설치돼 있다. native-build 스크립트가 설치된 NDK와 compiler 경로를 잡는다.
- Android Studio에서 여는 폴더: `D:\App coding\CrowShow_m\src-tauri\gen\android`, 모듈 app. 폰은 arm64, PC 에뮬레이터는 x86_64 APK를 선택한다.
- 파일 정리로 Rust target, Android build/.gradle/JNI 산출물을 제거했으므로 **다음 빌드는 처음보다 오래 걸릴 수 있다**. 소스·SDK·NDK·Gradle wrapper·node_modules·서명키는 보존했다.

```powershell
cd 'D:\App coding\CrowShow_m'
npm run lint
npm test
npm run build
$env:JAVA_HOME='C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME='C:\Android\Sdk'
cd src-tauri\gen\android
.\gradlew.bat assembleArm64Debug --no-daemon
.\gradlew.bat assembleX86_64Debug --no-daemon
```

두 ABI를 동시에 빌드하지 않는다. 둘 다 같은 frontend dist/TypeScript 산출물을 쓰므로 순서대로 실행한다. Cargo caches를 정리한 후에는 wrapper의 rustBuild 작업을 건너뛰면 안 된다. `npm run android:build:debug`는 x86_64 검증용 편의 스크립트다.

## 검증 이력

- TypeScript/Vite, ESLint, scripts/regression-v15.cjs 통과.
- 3,000획·72,000점 노트 저장과 재실행 복원, 실제 모바일 UI의 펜/핀치 취소·한글·12종 도형·변환·테마·프로젝트 저장·발표 배율 고정 통과.
- API 37 에뮬레이터에서 PDF URI 열기, .crownotebook 실제 파일 생성/재저장, 뒤로 가기, 인쇄 화면, 가상 확장 디스플레이, 키보드 위 완료 버튼과 한글/Enter를 확인했다.
- 실물 프린터·실제 HDMI/무선 확장·각 펜/Drive 제공자 조합을 에이전트가 전부 시험한 것은 아니다. 사용자의 이번 모바일 정상 동작 확인을 별도로 기록한다.
- 배포 직전 수정은 이름·버전/도움말 문구에 한정했다. 재빌드·lint·회귀·서명/메타데이터를 확인했다.

## 문서·보존·정리

- 기능표: PC_1_5_ANDROID_PARITY.md.
- 사용자 안내: USER_GUIDE.md.
- 이식 검증/스크린샷: docs/maintenance/2026-11-10-android-1.5.
- 최신 배포·정리: docs/maintenance/2026-11-10-android-1.5-release. APK-METADATA.json, CLEANUP.json, RELEASE-VERIFICATION.json 참조.
- 루트 AGENTS.md가 지정한 `D:\App coding\Segyo-On\docs\maintenance`에도 보고서만 보존한다. Segyo-On 앱 소스나 PC판은 작업하지 않았다.
- 소스 백업: `D:\App coding\_archive\2026-11-10-crowshow-m-before-1.5`.
- 검증 스크립트/로그: `D:\App coding\_archive\2026-11-10-crowshow-m-1.5-validation`.
- 이번 게시 임시 스크립트는 작업 종료 시 `_archive`로 이동한다. 재생성 가능한 빌드 캐시/중간 APK는 사용자의 명시적 지시로 삭제하고 목록·용량을 CLEANUP.json에 보존했다.
- 정리 합계는 논리 파일 크기 약 22.7GB이며, D 드라이브 여유 공간은 측정상 약 18.2GB 증가했다. 대상 17개가 삭제됐고 소스·SDK·서명키·최종/이전 게시 APK는 보존했다.

## GitHub 인증 주의

이번에는 `gh auth status`에 로그인 없음이 나왔지만 Git Credential Manager의 기존 GitHub 인증은 유효했다. 먼저 `git ls-remote`로 확인했고, 정상 Git credential 인터페이스가 제공한 인증을 **프로세스 환경에만 일시 적용**해 gh를 사용했다. 비밀번호/토큰을 문서·로그·소스에 저장하거나 출력하지 않았다. 새 채팅에서도 인증이 없다고 바로 재로그인을 요구하기 전에 기존 Git 인증을 확인할 수 있다. 브라우저 저장소나 비밀번호 관리자를 읽는 방식은 사용하지 않았다.

## 이어가기

### 종료 시 동기화 상태

소스 커밋 `aca45c9`와 v1.5.0 릴리스/APK/체크섬은 GitHub 게시 및 검증이 완료됐다. 마지막 게시 검증 JSON과 인계 문서 보충 커밋은 로컬에만 남아 있다. 마지막 전송 시 `Could not resolve host: github.com`이 반복됐고, 연결된 GitHub 도구도 이 비공개 저장소에 404를 반환했다. 다음 채팅에서 `git status --short --branch`를 확인하고 연결 복구 후 `git push origin main`을 실행하면 된다. 앱 소스나 APK를 다시 빌드·업로드할 필요는 없다. 태그를 이동하거나 강제 푸시하지 않는다.

사용자의 다음 요청을 확인한 뒤 현재 로컬/원격 상태와 이 문서를 읽는다. 이번 등록 요청은 1.5.0에 대한 것으로, 새 기능이나 다음 버전의 배포를 자동으로 의미하지 않는다. 새 채팅 때문에 이미 끝난 PC/Store 배포나 1.5 이식을 처음부터 다시 하지 않는다.
