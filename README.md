# CrowShow-m

CrowShow의 Android 모바일판 전용 프로젝트입니다. PDF 수업 자료를 기기 안에서 열고
슬라이드처럼 넘기며 필기·발표 도구를 사용할 수 있도록 개발합니다.

Windows PC판은 `D:\App coding\CrowShow`에서 별도로 관리합니다.

소스와 테스트 APK는 [비공개 GitHub 저장소](https://github.com/CrowScienceLab/CrowShow-m)에서 관리합니다.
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

- Android Studio, SDK 37, NDK 28.2 환경 구성 완료
- Pixel 7 / Android 17 x86_64 에뮬레이터 실행 완료
- 디버그 APK 빌드·설치·콜드 스타트 완료
- Android 시스템 PDF 선택기 호출 완료
- 모바일 세로 화면과 시스템 안전 여백 적용 완료
- v1.2.0: 오프라인 한글 PDF 리소스, 실제 배율과 맞춤 모드, 터치 화면 이동
- 필기 객체 수정 실행 취소, 전환 완료, PDF·캔버스 메모리 제한 개선

- v1.2.9: 첫 문서 열기·슬라이드쇼 시작·발표 페이지 이동 시 너비 맞춤 초기화
- Android PDF 연결 프로그램 등록, content URI의 최초 실행/실행 중 열기·공유 지원
- 첫 실행과 환경 설정의 PDF 기본 앱 지정 안내
- ARM64 테스트 APK 빌드 완료, 기존 ARM64 APK의 사용자 설치 성공 확인

앱 표시 이름은 CrowShow-m이며, 앱 ID와 기존 테스트 서명은 유지합니다. 새 APK를 덮어 설치하면 됩니다.
Google Play 배포용 정식 서명과 AAB는 후속 작업입니다. GitHub 업로드만으로 앱이 자동 업데이트되지는 않습니다.
