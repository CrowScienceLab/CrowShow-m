# CrowShow-m

CrowShow-m은 Android 휴대폰과 태블릿에서 수업 자료를 열고 필기하며 발표할 수 있는 앱입니다. 현재 배포 버전은 **2.11.0**입니다.

[Android 2.11.0 APK](https://github.com/CrowScienceLab/CrowShow-m/releases/download/v2.11.0/CrowShow-m-v2.11.0-Android-arm64-dev.apk) · [SHA-256](https://github.com/CrowScienceLab/CrowShow-m/releases/download/v2.11.0/SHA256SUMS-v2.11.0.txt) · [릴리스 내역](https://github.com/CrowScienceLab/CrowShow-m/releases)

## 주요 기능

- PDF 열기, 슬라이드 발표, 펜·형광펜·텍스트·도형 필기, 페이지 편집과 필기한 PDF 저장
- Notebook에서 수업 노트 작성 및 저장. `.crowshow` 프로젝트와 `.crownotebook` 노트 파일 열기
- HWP·HWPX를 기기에서 PDF로 변환. 조판 경고 확인, 변환 캐시 및 A4 PDF 저장
- PPT·PPTX를 오프라인에서 정적 슬라이드로 미리보기. 스와이프와 방향키로 이동

## 2.11.0 업데이트

- 파일 선택기와 Android 열기·공유 메뉴에서 PPT·PPTX를 읽습니다. PowerPoint MIME 유형이 제공되면 확장자가 없는 공유 파일도 엽니다. 원본은 최대 64 MiB입니다.
- PDF는 최대 256 MiB까지 엽니다. 문서를 바꾸기 전에 저장된 필기와 노트를 확인하고, 읽거나 검증할 수 없으면 현재 문서와 기존 기록을 보존합니다.
- 좁은 화면에서 시작 화면과 환경 설정이 잘리는 문제를 수정했습니다. PPT 미리보기는 가로 회전, 첫 방향키 입력, 스와이프, 뒤로 가기를 지원합니다.
- Android API 37 에뮬레이터에서 2.0 → 2.11 덮어 설치 후 최근 문서와 PDF 필기가 유지되는지 확인했습니다. PPT·PPTX 시험 파일 15장과 HWP·HWPX 열기를 확인했습니다.

PPT 미리보기는 정적 이미지로 표시되며 애니메이션과 편집은 지원하지 않습니다. 실물 기기의 펜 입력, 손바닥 방지, HDMI 출력과 인쇄는 추가 검증이 필요합니다.

## 설치

Android 7.0(API 24) 이상과 ARM64 기기가 필요합니다. GitHub 릴리스에서 APK와 체크섬을 받으세요. 기존 CrowShow-m 2.0과 동일한 인증서로 서명해 기존 설치 위에 업데이트할 수 있습니다. 배포 파일은 GitHub에서 제공합니다.

## 개발 및 안내

- [사용 안내](USER_GUIDE.md)
- [모바일 개발 및 빌드](MOBILE_DEVELOPMENT.md)
- [2.11.0 검증 기록](docs/maintenance/2026-12-18-android-2.11/REPORT.md)
- [Windows PC판](https://github.com/CrowScienceLab/CrowShow)
