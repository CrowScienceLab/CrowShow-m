# CrowShow-m 2.0.0 개인 설치본

버전 코드 2000000, ARM64(Android 7.0 이상). 기존 설치와 같은 앱 ID `lab.crowscience.crowshow.debug` 및 서명 인증서를 사용한다. `privateApk` 빌드 유형에서 디버깅과 평문 네트워크를 끈다. APK는 비공개 GitHub 릴리스와 Google Drive 링크에서 제공한다.

- PC 1.6의 시작 화면, 독립 노트, Notebook 메뉴와 배경, 도구 아이콘과 메뉴 닫기 동작을 이식했다.
- PC 2.0과 같은 패치의 rhwp 0.9.1을 ARM64로 빌드했다. HWP/HWPX 로컬 변환, 조판 경고, 검증된 변환본 캐시와 캐시 초기화, A4 PDF 저장을 지원한다. 기기 글꼴에 더해 배포 가능한 수식 글꼴을 포함한다.
- Android의 펼침 메뉴, 터치/펜, 시스템 파일 선택·저장, 인쇄 및 청중 화면 경로를 유지했다. Windows 갱신·설치·폴더 연결과 웹 사이트용 원격 문서 직접 로드는 플랫폼별 경로다.
- WebView의 내비게이션과 하위 프레임을 제한한다. 시스템 문서의 읽기 권한은 Android 선택기가 제공한다. 가져오기 작업을 순차화하고 앱 전용 임시 공간, 파일 형식·크기, IPC 조각 크기, 변환 시간과 출력 크기를 제한했다.

모바일 프로젝트 루트에서 `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/android-private-apk.ps1`로 조립한다. 기본 변환기 소스는 프로젝트 내 `vendor/rhwp`에 있으며 스크립트가 고정 커밋과 조판 패치 적용 여부를 확인한다. 다른 사본을 지정할 때만 `-RhwpSource`를 사용한다. 오프라인 조립은 캐시에 없는 Gradle Android Lint 도구를 생략한다. TypeScript 빌드, Oxlint, 모바일 회귀 검사와 Android Kotlin 컴파일을 수행하고 API 37 에뮬레이터에서 기존 앱 위에 업데이트 설치했다.

ARM64 휴대폰의 화면·펜 조작과 각 기기의 글꼴 차이는 실기기에서 확인해야 한다.

에뮬레이터에서 HWP를 열고 A4 PDF 2쪽(각 595×841pt)을 저장했다. HWPX에서 조판 경고 및 변환본 열기 동작을 확인했다. 일부 시험지 수식의 특수 기호가 기본 수식 글꼴을 추가한 뒤에도 네모로 남았다. 수식이 많은 문서는 한컴에서 내보낸 원본 PDF를 사용할 수 있다.
