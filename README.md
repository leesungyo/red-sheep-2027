# red-sheep-2027
정미년 새해 소망으로 나만의 붉은 양을 만드는 인터랙티브 연하장 · An illustrated New Year card for 2027


[연하장 열기 · Open card](https://leesungyo.github.io/red-sheep-2027/)

한국어와 영어로 소망을 1~5개 선택해 양을 만듭니다. 첫 소망이 꼬리와 덕담을 정합니다. 이름은 선택 사항이며 PNG와 공유 링크에 포함됩니다.

## 코드 구조

- `index.html`과 `styles/card.css`에서 화면과 색상을 수정합니다.
- `js/content.js`와 `js/motifs.js`에 같은 키로 소망과 도형을 추가합니다.
- `js/shapes.js`는 3가지 자세를 그리는 벡터 경로입니다.
- `assets/red-sheep-flat.svg`는 필터 없이 편집할 수 있는 기본 양입니다.

로컬에서는 루트에서 `python3 -m http.server 8080` 실행 후 http://localhost:8080/ 을 엽니다.
