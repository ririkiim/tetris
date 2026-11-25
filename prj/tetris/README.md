# BLOCKS — 클래식 테트리스

Python 3.12와 `uv`로 초기화한 프로젝트이며, 게임은 별도 백엔드 없이 Vite SPA로 동작합니다.

## 실행

Node.js 20 이상과 Python 3.12가 필요합니다.

```bash
cd /home/kilroy/prj/tetris
uv sync
npm install
npm run dev
```

터미널에 표시된 주소(기본 `http://localhost:5173`)를 브라우저에서 여세요.

프로덕션 빌드와 미리보기:

```bash
npm run build
npm run preview
```

게임 규칙 테스트:

```bash
npm test
```

## 조작법

- ← / →: 블록 좌우 이동
- ↓: 빠른 낙하 (누르고 있으면 반복 낙하)
- ↑ 또는 X: 블록 회전
- 스페이스바: 즉시 낙하
- P 또는 일시정지 버튼: 일시정지 / 계속하기
- 시작 버튼: 게임 시작 또는 게임 오버 후 새 게임
- 모바일: 보드 아래의 방향/회전/낙하 버튼 사용

한 줄 제거, 낙하 거리, 레벨에 따라 점수를 얻습니다. 10줄을 제거할 때마다 레벨과 낙하 속도가 올라갑니다.

## 구조

- `index.html`: SPA 문서, 키보드 및 보드 접근성 라벨
- `src/game.js`: 렌더링과 분리된 게임 규칙과 상태 전이
- `src/renderer.js`: 캔버스 보드와 미리보기 및 상태/점수 표시
- `src/main.js`: 입력 처리와 게임 루프
- `src/style.css`: 반응형 UI
- `src/game.test.js`: 게임 규칙 단위 테스트
