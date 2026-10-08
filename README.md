# CrowShow Mobile

CrowShow의 Android 모바일판 전용 프로젝트입니다. PDF 수업 자료를 기기 안에서 열고
슬라이드처럼 넘기며 필기·발표 도구를 사용할 수 있도록 개발합니다.

Windows PC판은 `D:\App coding\CrowShow`에서 별도로 관리합니다.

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

- Android Studio, SDK 37, NDK 28.2 환경 구성 완료
- Pixel 7 / Android 17 x86_64 에뮬레이터 실행 완료
- 디버그 APK 빌드·설치·콜드 스타트 완료
- Android 시스템 PDF 선택기 호출 완료
- 모바일 세로 화면과 시스템 안전 여백 적용 완료
- v1.2.0: 오프라인 한글 PDF 리소스, 실제 배율과 맞춤 모드, 터치 화면 이동
- 필기 객체 수정 실행 취소, 전환 완료, PDF·캔버스 메모리 제한 개선

arm64 실기기, Android 공유 인텐트, 서명된 AAB와 배포 설정은 후속 작업입니다.
