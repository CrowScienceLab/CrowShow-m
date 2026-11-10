# CrowShow-m 1.5.0 · Android

제작: Crow Science Lab. 사용자 모바일 테스트 정상 작동 확인: 2026-11-10.

PC CrowShow 1.5의 PDF 발표·필기·선택·도형·Notebook·페이지 편집·인쇄·테마·도움말을 Android에 이식했습니다. 두 손가락 확대/이동/발표 넘김, 펜 우선, 작은 메뉴와 키보드 입력을 Android에 맞게 연결했습니다.

- 여러 노트·페이지·용지·배경색·1/2페이지 보기, 이미지·링크·PDF 가져오기.
- .crownotebook, .crowshow, 편집/필기 포함 PDF와 노트 PDF 저장. 노트 저장 위치 기억과 같은 파일 갱신.
- 올가미/영역 선택, 독립 크기·회전·각도·복사·반전, 12종 도형, 글자 서식.
- PDF 페이지 삽입·복사·회전·삭제·순서 변경, 범위/모아찍기 인쇄.
- 비동기 자동 저장, 대량 필기 캐시, 네 테마, 상세 도움말.
- Android PDF 연결 프로그램, 시스템 파일 선택기/Drive 제공자, PrintManager, 지원되는 확장 디스플레이.

## 설치 파일 구분

- **CrowShow-m-v1.5.0-Android-arm64.apk**: 실제 휴대폰·태블릿용.
- **CrowShow-m-v1.5.0-Android-x86_64-emulator.apk**: PC Android 에뮬레이터 전용.
- SHA256SUMS-v1.5.0.txt: 두 APK 체크섬.

기존 CrowShow-m을 삭제하지 말고 덮어 설치합니다. 기존 앱 ID와 같은 테스트 인증서를 유지했습니다. 현재 APK는 debug 서명이며 Google Play 정식 배포본이 아닙니다. Android 7.0/API 24 이상을 대상으로 합니다.

너비 맞춤이 100%입니다. 새 버전도 GitHub에서 APK를 내려받아 설치하며 자동 업데이트되지는 않습니다. 비공개 저장소이므로 로그인과 저장소 접근 권한이 필요합니다.

Drive 제공자·실제 프린터·HDMI/무선 확장·스타일러스는 기기 지원에 따라 달라집니다. `.crownotebook`은 편집 원본이고 PDF는 공유/인쇄용입니다. 이전 자료를 비동기 저장소로 이전하므로 구버전으로 돌아가기 전에 파일로 내보내세요.

[사용 안내](https://github.com/CrowScienceLab/CrowShow-m/blob/main/USER_GUIDE.md) · [기능 비교표](https://github.com/CrowScienceLab/CrowShow-m/blob/main/PC_1_5_ANDROID_PARITY.md)
