# CrowShow Mobile 1.2.6 도구별 설정 메뉴

2026-10-09. 모바일 프로젝트 `D:\App coding\CrowShow_m`에 적용.

## 변경

- 다른 도구 탭을 제거하고 현재 도구의 설정만 표시한다. 편집 화면과 슬라이드쇼에 동일하게 적용한다.
- 펜·형광펜·레이저는 기본 색상표, 큰 현재 색상 버튼, 굵기, 닫기를 제공한다. 레이저 굵기는 점과 잔상에 반영한다.
- 큰 색상 버튼은 색조와 채도/명도 영역, HEX 입력, 미리보기, 적용/취소를 갖춘 보조창을 연다. 보조창 사용 중에는 부모 메뉴가 자동으로 닫히지 않는다.
- 텍스트 메뉴와 입력창에 볼드체·외곽선·그림자·이탤릭·밑줄·폰트 크기·글꼴·색상표를 제공한다. 서식을 주석에 저장하고 다시 편집하거나 프로젝트를 불러올 때 유지한다. PDF 출력 렌더러도 해당 서식을 처리한다.
- 도형 메뉴는 테두리/채우기, 색상표, 도형 아이콘만 표시한다. 기존 손가락 선택 항목은 입체 체크 표시로 교체했다. 이전 프로젝트의 손가락 도형은 호환성을 위해 읽기와 렌더링을 유지한다.
- 까마귀 얼굴은 참고 이미지의 안경·눈·노란 부리·깃털을 반영한 투명 PNG를 사용한다. 메뉴와 슬라이드 도형에 동일한 이미지가 사용된다. 이미지 로드 후 기존 주석을 다시 그리며 PDF 출력 전 로드 완료를 기다린다.
- 마지막 별도 색상표 도구 버튼을 제거했다. 작은 메뉴는 해당 아이콘 근처에 나타나고 발표 화면의 크기를 변경하지 않는다. 슬라이드쇼에서 다른 도구 선택 시 이전 메뉴를 닫는다.

## 검증

- `npm run build`, `npm run lint`, `npm test` 통과.
- 기존 PDF 로딩·캐시·실행 취소 검사를 유지하고, 새 텍스트 서식의 프로젝트 직렬화와 잘못된 값 거부, 기존 손가락/새 체크/까마귀 도형 호환성 검사를 추가했다.
- 별도 브라우저 테스트 PDF에서 도구별 메뉴, 굵기, 임의 색상 `#123abc`, 보조창 유지, 한글 입력, 다섯 텍스트 효과 및 크기 32 저장을 확인했다.
- 실제 Canvas 텍스트 외곽선과 체크/까마귀 렌더링, 까마귀 PNG의 투명 모서리를 확인했다. `rendered-styles.png`에 보존했다.
- 텍스트와 체크/까마귀 도형을 포함한 `tool-styles-annotated.pdf`를 내보내고 1페이지 및 원래 페이지 너비 960을 확인했다.
- 슬라이드쇼 텍스트 메뉴에서 펜 메뉴로 전환하면 이전 메뉴가 닫히며, 메뉴 전후 슬라이드 너비·높이 차이가 1px 미만인 것을 확인했다.
- Android API 37 x86_64 에뮬레이터에 최종 APK를 설치했다. 각 도구의 메뉴, 굵기, 서식 버튼, 까마귀 이미지, 임의 색상 보조창을 확인하고 원본 화면 캡처를 보존했다. 검사 전후 기존 주석 데이터는 동일했다.
- 기존 에뮬레이터 문서에서 텍스트 입력 검사는 자동 승인 검토가 주석 변경 가능성을 이유로 거절했다. 입력·저장·내보내기는 별도 테스트 PDF에서 수행하고, 에뮬레이터에서는 입력·그리기·저장 없이 메뉴만 확인하는 검사로 변경했다.
- APK: `src-tauri\gen\android\app\build\outputs\apk\x86_64\debug\app-x86_64-debug.apk`. 이 작업에서는 ARM 실기기 설치를 검증하지 않았다.
- 임시 검증 스크립트와 주석 저장 샘플은 `D:\App coding\_archive\2026-10-09-crowshow-tool-styles`로 보관한다.

## 이미지 생성 기록

imagegen 스킬의 내장 도구 사용. 참고: `C:\Users\user\Downloads\Snipaste_2026-09-26_12-02-20.png`.
저장 자산: `src/assets/crow-head.png` (투명 배경). 체크 표시는 기존 도형 시스템에 맞춰 SVG/Canvas로 구현했다.

생성 프롬프트:

> Use case: identity-preserve. Asset: CrowShow toolbar icon and slide stamp. Create one clean transparent-background icon of ONLY the crow's head/face from this reference. Preserve the recognizable friendly smart face, dark charcoal detailed feathers and forehead tuft, large expressive brown eyes, black rectangular glasses, bright large golden yellow beak pointing left and warm 3D illustrated style. Remove all neck, clothing, shoulders, background and shadow outside the head. Tight square composition centered with small safe padding, complete beak and tuft never clipped. The head must look like the attached character, not a generic simplified bird. No text, no border, no badge, no extra symbols. Actual transparent alpha background.
