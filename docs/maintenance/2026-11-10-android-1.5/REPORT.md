# CrowShow-m Android 1.5 개발 및 검증

> 최신 보정(2026-11-10): 사용자가 모바일 테스트 정상 작동을 확인하고 GitHub 등록을 지시했습니다. 아래 업로드 보류 문구는 개발 당시 이력입니다. 현행 상태는 `HANDOFF.md`와 `docs/maintenance/2026-11-10-android-1.5-release/REPORT.md`를 확인하세요.

날짜: 2026-11-10 / 제작: Crow Science Lab

사용자 요청: 배포된 PC 1.5와 같은 기능의 Android판 개발. 업로드는 기능 확인 후 진행한다.

## 범위와 기준

PC 기준: `D:\App coding\CrowShow` 1.5.0, HEAD `fca9729a9260f26f44f2406081dceea7f11f954c`. PC 폴더의 기존 문서 변경 사항은 유지했고 소스·배포본은 수정하지 않았다.

Android 작업 위치: `D:\App coding\CrowShow_m`. 기존 1.2.9 소스와 네이티브 파일은 `D:\App coding\_archive\2026-11-10-crowshow-m-before-1.5`에 보관했다.

기능별 상세 표와 실기기 확인 순서는 프로젝트 루트 `PC_1_5_ANDROID_PARITY.md`에 있다.

## 구현

- PC의 PDF·필기·선택·12종 도형·Notebook·페이지 편집·인쇄 미리보기·테마·도움말·비동기 저장을 이식했다.
- PDF와 Notebook의 너비 맞춤을 100%로 표시한다. 단계별 +/-가 100%를 경유한다. 기존 모바일 요구인 발표 페이지 이동 후 기본 너비 복귀를 유지한다.
- 공통 도구바, 자동 숨김 발표 오버레이, 터치용 페이지 순서 버튼, 비율 유지 체크박스, 가로·세로 레이아웃을 적용했다.
- PDF/노트의 핀치와 두 손가락 이동, 발표 좌우 스와이프, 펜 우선·펜 전용, 핀치 시작 시 필기/부분 지우기 취소를 지원한다.
- Android SAF로 PDF/프로젝트/Notebook을 저장한다. 노트는 지속 URI 권한을 받아 저장 위치를 기억하며 다음 저장 때 같은 파일을 갱신한다. 다른 이름 저장과 취소·오류도 구분한다.
- Android 파일 선택기에 제공되는 Google Drive 위치를 이용한다. PC의 동기화 폴더 API나 Windows 업데이트 명령을 Android에서 호출하지 않는다.
- Android PrintManager 인쇄, 외부 링크 Intent, Presentation 확장 화면을 연결했다. 외부 화면이 닫히면 추가 프레임 생성을 중단한다.
- 키보드 안전 여백·한글 조합·Android Enter 줄바꿈·뒤로 가기를 보완했다.
- 이전 모바일 체크 표시·까마귀 얼굴과 텍스트 서식을 보존했다. 새 메뉴에는 제거된 PC 기능을 다시 넣지 않았다.
- Windows에서 이미지 교체 시 Vite 파일 감시가 EBUSY로 종료되는 것을 방지하기 위해 폴링 감시와 진단/리소스 폴더 제외를 적용했다.

## 검증 결과

- TypeScript/Vite, ESLint, 1.5 회귀 검사 통과.
- 회귀: 묶음 변환과 실행 취소/다시 실행, 부분 지우기 취소, 기존 필기 읽기, 독립 너비 조절, 핀치/스와이프 분리, 너비 100%/배율 단계, 마지막 노트 삭제, 노트 파일 호환, PDF 페이지 편집.
- 모바일 브라우저 실제 UI: 펜, 핀치 시 추가 필기 방지, 한글 텍스트, 12종 도형, 회전/반전, Pink/Blue 테마, .crowshow 내보내기, 3,000획·72,000점 노트 파일 저장 및 재실행 복원, 세로 보기, 메뉴 출몰 시 발표 크기 고정, 인쇄 연결.
- 기존 체크 표시와 까마귀를 좌우 반전한 픽셀과 정상 도형의 미러 픽셀을 비교해 통과. 기존 자료에서 도형이 사라지지 않는다.
- API 37 에뮬레이터: 기존 앱 위 설치, 문서 URI PDF 열기, .crownotebook 실제 파일 생성과 JSON 확인, 저장 선택기를 다시 띄우지 않는 파일 갱신, 뒤로 가기로 노트 닫기, 시스템 인쇄 화면, 가상 외부 디스플레이 Presentation 출력 통과.
- 테스트 PDF는 별도 생성한 문서다. 실제 저장 선택기는 Android 키보드 탐색으로 확인했다. 원시 외부 경로 URI는 scoped storage 권한 오류가 나므로 실제 MediaStore content URI로 검증했다.
- 최종 APK에서 터치로 텍스트 입력창 열기, 실제 한글 키보드 표시, Enter 줄바꿈, 입력 내용 유지, 키보드 위 완료 버튼의 화면 내 위치를 확인했다. 가로 입력창은 확대된 페이지 밖의 고정 레이어에 배치한다. 외부 디스플레이 해제 이벤트도 확인했다.
- 화면 증거 PNG는 이 폴더에 있다. 실제 휴대폰/태블릿의 펜 종류·Drive 제공자·프린터·HDMI/무선 확장 화면은 사용자의 기기에서 추가 확인해야 한다.

## 배포 상태

이 빌드는 사용자 기능 확인용이다. **GitHub push, 릴리스 생성, APK 업로드, Google Play 업로드를 하지 않는다.** 기존 1.2.9 GitHub 릴리스는 그대로 둔다.

앱 ID `lab.crowscience.crowshow.debug`와 기존 테스트 서명을 유지한다. 버전은 1.5.0, versionCode 1005000이다. 최종 APK 메타데이터와 SHA256은 `APK-VERIFICATION.txt`에 기록한다.

사용자 설치 파일: `release/android/CrowShow-m-1.5.0-arm64-review.apk`, 150,447,219 bytes. SHA256: `8ffde1d5fb05c09e83bbea6bd935ae7c043da92ec73b86f3814423b20ca13267`. 에뮬레이터용은 별도 x86_64 APK로 구분했다. 기존 테스트 인증서 SHA256 `8800a992089aa80d1b52f0c4e22f00be95c8b91b6889e11f635d88f13870861a`가 유지되어 기존 앱 위 설치를 확인했다.

임시 검증 스크립트/로그는 작업 종료 시 `D:\App coding\_archive\2026-11-10-crowshow-m-1.5-validation`으로 옮긴다. 루트 AGENTS.md 지정 보존 경로에도 이 검증 보고서를 보관한다.

## Android 공식 근거

- https://developer.android.com/training/printing/html-docs
- https://developer.android.com/reference/android/app/Presentation
- https://developer.android.com/training/data-storage/shared/documents-files
