# CrowShow_PC 개발3 안정화 변경의 모바일 적용

작업일: 2026-10-09

## 기준과 범위

- 참조: `CrowShow_PC 개발3`, `D:\App coding\CrowShow`.
- 이식 기준: `8065a7b`(1.1 PDF 개선), `70c88c9`(1.2 배율·품질·스크롤 안정화).
- 적용: `D:\App coding\CrowShow_m`, 버전 1.2.0.
- Windows Store·Windows 설치 업데이트는 모바일 기능으로 이식하지 않았다.
- React 화면·PDF·필기·발표·저장 코드, Rust 진입점, Android 빌드 경로를 점검했다.

## PC에서 이식한 변경

- CMap, 기본 글꼴, WASM, ICC 리소스를 패키지에 포함하여 오프라인 PDF 렌더링 지원.
- 대용량 PDF는 256KiB 요청 범위로 worker에 제공. 최초 페이지 크기만 읽고 나머지는 필요할 때 조회.
- 기존 SHA-256 문서 ID 유지로 필기와 최근 파일 호환 보존.
- 실제 100% 배율, 페이지 맞춤·너비 맞춤, 확대 기준점 보존, 스크롤 지원.
- PDF 렌더링 약 16MP/변 길이 16384 제한, 캐시 96MiB/16개 제한, 썸네일 지연 렌더링.

## 검토 중 수정한 오류와 개선

1. 모바일에서 숨겨졌던 확대·맞춤 제어를 하단 둘째 줄에 제공. 작은 화면의 썸네일 기본 닫힘.
2. 선택 도구의 빈 영역 터치 드래그로 스크롤. 펜·객체 조작과 별도 처리.
3. 필기 객체 이동·회전·크기·문장 수정의 실행 취소 누락 수정. 드래그 한 번을 기록 하나로 처리.
4. 지우기 취소 시 원래 객체 겹침 순서 복원. store 변경 시 실행 취소 버튼 상태 갱신.
5. 페이지 변경 시 이전 페이지의 그리기·선택·텍스트 편집 상태 재사용 방지. pointercancel 시 미완성 조작 정리.
6. 한글 IME 조합 중 Enter 입력이 문장을 조기에 저장하지 않도록 수정.
7. 발표 도구 모음이 터치 이동으로 다시 나타나도록 변경. 터치 레이저·스포트라이트 해제 처리.
8. 전환 설정 객체의 재생성 때문에 타이머가 취소되어 애니메이션이 끝나지 않는 문제 수정.
9. 비활성 효과의 반복 프레임 그리기 중지. PDF뿐 아니라 필기·효과·미리읽기·내보내기 캔버스도 할당량 제한.
10. 캔버스 교체 시 렌더 취소 및 오래된 렌더 작업 정리 보호.
11. 프로젝트 전체 구조·페이지·필기·전환·노트 검증 후 적용. 잘못된 파일은 현재 필기를 변경하지 않음.
12. IndexedDB 실패·취소 시 연결 정리. 내보내기 시작 시 필기 스냅샷 사용.
13. Android에서 Windows 전용 Rust 명령·의존성을 제외하고 JS bridge 호출도 방어.
14. NDK 버전 정렬 수정. 직접 Gradle 빌드에서도 앱 버전 속성 동기화. Windows PowerShell UTF-8 BOM 때문에 버전 이름이 누락되던 문제를 ASCII 속성 파일로 수정.

메모리 제한은 개별 캔버스 및 캐시 제한이며 앱 전체 메모리의 상한을 뜻하지 않는다.

## 검증

- `npm.cmd run build`: TypeScript·Vite 성공. 큰 JS 청크 안내 경고는 남음.
- `npm.cmd run lint`: 경고·오류 없음.
- `npm.cmd test`: 문서 간 캐시 분리, 배율·줌 기준점·밀도·캐시 용량, 잘못된 PDF 복구, worker 정리, 동시 로딩, 대용량 범위 요청, 객체 수정 undo/redo, 드래그 기록 묶음, 겹침 순서, 프로젝트 원자적 검증, 지우개 종횡비 검사 통과.
- `cargo fmt --check`: 통과.
- Windows Rust 코드 컴파일은 임시 아이콘을 `TAURI_CONFIG`로 지정해 `cargo check --lib` 통과. 모바일 저장소에 Windows 아이콘을 추가하지 않음.
- Edge 모바일 412×915 화면: PDF 열기, 100%, 빈 영역 터치 이동, 세로 PDF 너비 맞춤 스크롤, 전환 완료, 터치 필기 undo/redo, 발표 도구 복귀 통과. JS 예외 없음.
- Android 17/API 37 x86_64: APK 빌드·설치·콜드 스타트 성공. 기존 최근 PDF `Entropy_Masterclass.pdf` 열기, 실제 100%, 페이지 이동·전환 완료, 화면 맞춤 통과. JS 예외와 AndroidRuntime 충돌 없음.

## 결과와 한계

- 테스트 APK: `src-tauri/gen/android/app/build/outputs/apk/x86_64/debug/app-x86_64-debug.apk`.
- 설치 확인: `versionName=1.2.0`, `versionCode=1002000`.
- APK 크기: 146,176,185 bytes.
- SHA-256: `0EA3B78CF28D16DB1D408C29FCF2C13E14837CEDDF65F5F244C508ED882D01F3`.
- 에뮬레이터용 디버그 APK이며 arm64 실기기·서명된 AAB 배포 패키지가 아니다.
- 화면 회전·백그라운드 복귀·저메모리 실기기·Android 네이티브 파일 저장/공유는 추가 검증 대상.
- Gradle의 기존 API/JDK 호환성 경고는 빌드를 막지 않는다.
- 검증 중 임시 스크립트·PDF·아이콘은 `D:\App coding\_archive\2026-10-09-crowshow-mobile-review`에 보존.

## 화면 자료

- `mobile-fit.png`: 모바일 전체 페이지 맞춤·도구 모음.
- `mobile-width.png`: 세로 PDF 너비 맞춤.
- `android-start.png`: 실제 Android 초기 화면.
- `android-pdf.png`: 실제 Android 기존 PDF 실행 화면.

WebView CDP의 화면 캡처는 PDF 캔버스 내용을 비워 보이는 경우가 있어,
최종 PDF 실행 자료는 Android `screencap` 결과와 PDF 캔버스 픽셀을 직접 비교해 확인했다.
