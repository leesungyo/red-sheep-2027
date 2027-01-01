# red-sheep-2027
정미년 새해 소망으로 나만의 붉은 양을 만드는 인터랙티브 연하장 · An illustrated New Year card for 2027


[연하장 열기 · Open card](https://leesungyo.github.io/red-sheep-2027/)

한국어와 영어로 소망을 1~5개 선택해 양을 만듭니다. 첫 소망이 메인 장면을 정하고, 나머지 소망이 그 장면 안에 어우러집니다. 내 이름은 시작할 때, 양 이름은 결과 페이지에서 입력합니다. 둘 다 선택 사항이며 PNG와 공유 링크에 포함됩니다.

## 코드 구조

- `index.html`과 `styles/card.css`에서 화면과 색상을 수정합니다.
- `js/content.js`에 한국어와 영어 문구가 있습니다.
- `js/plates.js`는 16가지 그림, `js/anchors.js`는 그 안에서 변경할 수 있는 위치입니다.
- `js/details.js`에서 부위별 벡터를 편집합니다. `js/scene.js`는 겹치지 않게 조합하고 `js/print.js`는 화면과 PNG에 같은 질감을 입힙니다.
- `js/pairs.js`는 소망 조합에 맞는 장면을 찾습니다. 손으로 맞춘 장면은 `assets/scenes/`, 미리 합성한 장면은 `assets/mix.json`에 있고 `js/mix.js`가 읽습니다.
- `js/shapes.js`와 `js/motifs.js`는 원형 춤과 예전 연하장 복원에 사용합니다.
- `assets/red-sheep-flat.svg`는 필터 없이 편집할 수 있는 기본 양입니다.
- `assets/headline.svg`는 메인 제목 '붉은 양 만들기'의 글자 도형입니다.
- `assets/headline-bouncy.svg`는 10차에서 확정한 한글 레터링의 보존본입니다. 수정하거나 지우지 않습니다.
- `assets/sheep-head.svg`는 '당신의 멋쟁이' 양옆의 양 머리입니다.

로컬에서는 루트에서 `python3 -m http.server 8080` 실행 후 http://localhost:8080/ 을 엽니다.

## 이어서 작업하기

진행 상황과 다음 할 일은 [PROGRESS.md](PROGRESS.md)에 있습니다. `headline.svg`, CSS, JS를 고치면 그 파일을 부르는 곳의 `?v=` 숫자를 올려야 방문자에게 이전 파일이 보이지 않습니다.
