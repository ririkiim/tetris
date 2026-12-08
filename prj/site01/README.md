# 모두의 AI 랩 — 로컬 AI 서비스 홈페이지

Python과 `uv`로 초기화한 프로젝트이며, HTML, CSS, JavaScript를 활용하여 로컬 AI 대여 및 GPU 인프라 서비스 홈페이지를 구현하였습니다.

## 실행

`index.html` 파일을 브라우저에서 직접 열거나, 프로젝트 디렉터리에서 다음 명령어를 실행합니다.

```bash
uv sync
uv run python -m http.server 8000
```

브라우저에서 `http://localhost:8000`에 접속합니다.

## 주요 기능

- 로컬 AI 대여 서비스 및 GPU 인프라 소개
- AI 시스템 구성 및 구축 절차 안내
- OpenAI 호환 API 연결 테스트
- 계정 신청 폼 및 입력값 검증
- 게시판 카테고리 필터링 및 질문 모달
- 반응형 웹 디자인 및 모바일 메뉴
- 방문 상담 및 위치 안내 UI

## 사용 기술

- HTML: 웹페이지 구조 및 콘텐츠 구성
- CSS: 레이아웃, 디자인 및 반응형 화면 구현
- JavaScript: 사용자 인터랙션 및 API 요청 처리
- SVG: 아이콘 및 시스템 구성 시각화
- uv: Python 프로젝트 및 실행 환경 관리

## 프로젝트 구조

```text
site01/
├── src/
│   └── site01/
│       └── __init__.py
├── .python-version
├── index.html
├── pyproject.toml
├── uv.lock
└── README.md
```

HTML, CSS, JavaScript를 `index.html`에 통합하여 별도의 프론트엔드 패키지 설치 없이 실행할 수 있도록 구성하였습니다.

## 참고 사항

- API 연결 테스트는 OpenAI 호환 API를 제공하는 서버를 대상으로 동작하며, 서버의 CORS 정책에 따라 연결이 제한될 수 있습니다.
- API 키는 소스 코드에 포함하지 않으며 별도로 저장하지 않습니다.
- 계정 신청 및 게시판은 프론트엔드 데모로 구현하였으며, 실제 서비스 운영을 위해서는 백엔드 연동이 필요합니다.
