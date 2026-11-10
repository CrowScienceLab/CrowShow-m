# 다음 채팅에 붙여 넣을 내용

CrowShow-m Android 개발을 이어갑니다.

현행 프로젝트는 `D:\App coding\CrowShow_m`입니다. 먼저 `HANDOFF.md`, `PC_1_5_ANDROID_PARITY.md`, `docs/maintenance/2026-11-10-android-1.5-release/REPORT.md`와 그 폴더의 게시/정리 JSON을 읽고 로컬·원격 상태를 확인하세요.

PC판 `D:\App coding\CrowShow`의 1.5 기능을 Android 1.5.0으로 이식했고, 제가 휴대폰에 설치해 정상 작동을 확인한 뒤 CrowShow-m 이름·버전을 정리하고 비공개 GitHub 등록을 지시했습니다. 저장소는 `CrowScienceLab/CrowShow-m`, 릴리스는 `v1.5.0`입니다. Google Play는 미등록입니다. PC판 배포와 이식 작업을 중복하지 마세요.

앱 ID `lab.crowscience.crowshow.debug`와 기존 서명을 유지합니다. 폰/태블릿은 ARM64, PC 에뮬레이터는 x86_64입니다. 불필요한 Rust/Gradle 빌드 산출물을 정리했으므로 다음 재빌드는 시간이 걸릴 수 있습니다. 소스·서명키·SDK·최종 APK는 보존했습니다.

제가 이 내용에 이어 제시하는 새 요청을 작업 범위로 삼아 주세요.

직전 작업 종료 시 소스와 v1.5.0 릴리스/APK 등록은 완료됐지만 마지막 검증 기록·인계 문서 보충 커밋의 푸시만 GitHub DNS 오류로 남았습니다. 연결이 복구되면 현재 상태 확인 후 `git push origin main`으로 마무리하세요. 재빌드는 필요 없습니다.
