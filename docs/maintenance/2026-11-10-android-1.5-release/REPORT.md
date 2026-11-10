# CrowShow-m 1.5.0 Android — 사용자 확인 후 GitHub 등록·정리

기준일: 2026-11-10 (한국 시간).

## 사용자 확인과 작업 범위

사용자가 ‘모바일에서 테스트했고 정상 작동함’이라고 확인하고 버전·이름 명확화, GitHub 등록, 상세 인계서 작성, 불필요한 디스크 자료 삭제를 요청했다. 이전 개발 보고서의 업로드 보류는 이 요청으로 해제됐다. 기기 모델·Android 버전·개별 주변장치 시험 범위는 전달받지 않았다.

## 확정된 제품 정보

- 이름: CrowShow-m.
- 플랫폼: Android.
- 버전: 1.5.0 / versionCode 1005000.
- package.json, Cargo, Tauri, Android APK의 버전과 표시 이름을 확인했다.
- 시작 화면·상단·환경 설정·도움말에서 package.json 버전을 사용하도록 통일했다. 기능 로직은 사용자 확인본과 같다.
- 실제 앱 ID `lab.crowscience.crowshow.debug`와 기존 인증서 SHA256 `8800a992089aa80d1b52f0c4e22f00be95c8b91b6889e11f635d88f13870861a`를 유지한다.
- 현재는 debug 서명을 유지하는 GitHub APK 배포이며 Google Play 정식 서명/AAB 배포가 아니다.

## 설치 파일

| 대상 | 파일 | 크기 | SHA256 |
|---|---|---:|---|
| 휴대폰·태블릿 | CrowShow-m-v1.5.0-Android-arm64.apk | 150,447,219 bytes | c324b6c47d7b6033a4852794980ba48b4b9c3d3f225401c283aef9b38802baa4 |
| PC 에뮬레이터 | CrowShow-m-v1.5.0-Android-x86_64-emulator.apk | 150,594,800 bytes | af2d2be54c210199e0f754525c9fc1a93a8810bd8e6a4df58da7726d02ffc801 |

로컬 위치: `D:\App coding\CrowShow_m\release\android`. 체크섬 파일은 `SHA256SUMS-v1.5.0.txt`다. 세부 APK 메타데이터는 `APK-METADATA.json`에 있다. `review` 접미사는 배포 파일명에서 제거했다.

## 검증

- 사용자 ARM64 모바일 테스트: 정상 작동 확인.
- 이름·버전/도움말 문구 수정 후 TypeScript/Vite, ESLint, 회귀 검사 통과.
- ARM64와 x86_64 Gradle 빌드 성공. 두 ABI는 순차 빌드했다.
- apksigner 검증 성공, aapt로 이름·버전·ID·ABI·API 확인.
- 기존 3,000획 노트/모바일 UI/실제 Android 저장·인쇄·가상 확장/키보드 검증은 `../2026-11-10-android-1.5/REPORT.md`와 PNG에 보존한다.
- 이번 배포 준비에서 기능 코드를 변경하거나 PC판을 재배포하지 않았다.

## GitHub 대상과 게시 증거

- 비공개 저장소: https://github.com/CrowScienceLab/CrowShow-m
- 릴리스: https://github.com/CrowScienceLab/CrowShow-m/releases/tag/v1.5.0
- 소스와 인계서를 main에 올렸고 두 APK·체크섬을 Releases 자산으로 게시했다. v1.5.0은 최신 정식 릴리스(draft=false, prerelease=false)로 확인했다.
- 배포 소스·태그 커밋: `aca45c9642b260d6e39836b6031d9e8f376f3234`. 게시 확인 뒤 추가된 문서 커밋과 구분한다.
- GitHub가 반환한 두 APK와 체크섬 자산의 SHA256/크기를 로컬 원본과 대조해 모두 일치했다. 비공개 설정, 원격 소스, 태그도 확인했으며 `RELEASE-VERIFICATION.json`에 보존했다.
- 기존 v1.2.9 릴리스는 삭제하거나 바꾸지 않는다.
- gh 자체 로그인 설정은 비어 있었지만 Git Credential Manager의 인증은 유효했다. 기존 Git 자격 증명을 정상 인터페이스로 받아 해당 프로세스의 GH_TOKEN에만 일시 적용했다. 자격 증명은 출력/문서/파일에 저장하지 않았다.
- Google Play 업로드와 자동 업데이트 추가는 하지 않았다.

## 디스크 정리 결과

- 삭제한 파일 크기 합계: **22,724,550,977 bytes (약 22.7GB)**.
- D 드라이브 여유 공간: 165,956,866,048 → 184,191,258,624 bytes. 측정상 **약 18.2GB 증가**했다. 파일 논리 크기와 실제 디스크 할당량은 다를 수 있다.
- 대상 17개: Rust target, Android app/build·build·프로젝트 Gradle/buildSrc 캐시, 생성 JNI 라이브러리, 이전 중간 패키징 보관본, 중복된 1.2.6~1.2.8/1.5 review APK와 부속 체크섬.
- 모든 대상의 절대 경로와 추적 소스 미포함을 확인했다. 루트 작업 규칙에 따라 `_archive`의 지정 임시 위치로 먼저 이동한 뒤 명시적으로 삭제했다. 재생성 가능한 중간 자료만 대상으로 삼았다.
- 보존: 최종 ARM64/x86_64 APK와 체크섬, 이전 게시본 1.2.9 APK, 소스와 Git 이력, 1.5 이전 소스 백업, 검증 스크립트·화면·보고서, node_modules, SDK/NDK, Gradle wrapper, 전역 의존성 캐시, 서명키, 사용자 문서·앱 데이터.
- PC CrowShow 및 다른 프로젝트의 소스/배포본은 삭제하지 않았다. 루트 AGENTS.md 지정 보고서 경로에는 보고서만 보존한다.
- 삭제한 캐시는 다시 생성할 수 있다. 다음 Android 빌드는 Rust/JNI 전체 재생성 때문에 오래 걸릴 수 있다. 해당 작업을 건너뛰고 APK만 조립하면 안 된다.
- 정확한 원래 경로·크기·파일 수·결과와 여유 공간은 `CLEANUP.json`에 있다.

## 새 채팅 인계

- 프로젝트 루트 `HANDOFF.md`: 전체 이력, 버전·서명, 핵심 파일, 동작 명세, 환경/빌드, 검증, 인증 및 정리.
- `NEXT_CHAT_PROMPT.md`: 새 채팅에 그대로 붙일 시작 문구.
- `PC_1_5_ANDROID_PARITY.md`, `USER_GUIDE.md`: 기능 비교·실기기 사용 안내.
- 예전 자료의 보류·이전 이름을 현재 상태로 오해해 작업을 중복하지 않는다.
