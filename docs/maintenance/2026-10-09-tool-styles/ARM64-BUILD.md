# 실제 기기 테스트 APK

2026-10-09. CrowShow Mobile 1.2.6.

- 빌드: `assembleArm64Debug --no-daemon` 성공.
- 전달 파일: `D:\App coding\CrowShow_m\release\android\CrowShow-1.2.6-arm64-test.apk`.
- 크기: 147,872,076 bytes (약 141 MiB).
- ABI: `arm64-v8a`만 포함. 최소 Android 7.0 (API 24).
- 패키지: `lab.crowscience.crowshow.debug`, versionCode `1002006`.
- `apksigner verify --verbose`: APK Signature Scheme v2 검증 성공.
- SHA256: `178B678825A44DEC533A7509408CEE21F3C6469D1754A66B350E34467B7C6675`.
- 실제 휴대폰/태블릿에 설치하여 실행하는 검증은 사용자가 진행할 예정.

APK를 기기에 복사하고 파일 관리자로 열어 설치한다. 안내에 따라 해당 앱의 '이 출처의 앱 설치 허용'을 켠다.

현재 모바일에는 GitHub 기반 업데이트 기능이 없다. 소스 또는 APK 업로드만으로 기기의 앱이 자동 업데이트되지는 않는다. GitHub Releases에 새 APK를 배포하면 사용자가 다운로드하여 설치할 수 있다. Google Play 배포에는 개발자 계정과 별도의 정식 서명/AAB 준비가 필요하다. 이 APK는 개발용 서명 및 `.debug` 패키지를 사용하므로 정식 Play 배포본과 구분된다.
