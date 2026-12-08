# 빅데이터 알고리즘 실습 프로젝트

빅데이터 알고리즘 강의에서 진행한 실습 프로젝트를 정리한 저장소입니다.

WSL(Ubuntu) 환경에서 Git, GitHub, uv 및 Hermes를 활용하여 다음 세 가지 프로젝트를 구현하였습니다.

## 1. 프로젝트 목록

| 프로젝트 | 주요 내용 | 사용 기술 |
|---|---|---|
| [Tetris](./prj/tetris) | 클래식 테트리스 게임 | JavaScript, HTML, CSS, Vite |
| [Site01](./prj/site01) | 로컬 AI 대여 서비스 홈페이지 | HTML, CSS, JavaScript |
| [Grading](./prj/grading) | 학생 성적 산출 및 조회 시스템 | Python, Pandas, SQLite, Streamlit |

## 2. 프로젝트 소개

### Tetris — 클래식 테트리스

- 블록 이동, 회전, 낙하 및 충돌 처리
- 점수 계산 및 레벨별 난이도 조절
- 게임 규칙과 렌더링 로직 분리
- 키보드 및 모바일 조작 지원
- 게임 규칙 단위 테스트

[소스 코드 및 실행 방법](./prj/tetris)

### Site01 — 로컬 AI 서비스 홈페이지

- 로컬 AI 및 GPU 인프라 서비스 소개
- AI 시스템 구성 및 구축 절차 안내
- OpenAI 호환 API 연결 테스트
- 계정 신청 폼 및 게시판 UI 구현
- 모바일 환경을 고려한 반응형 디자인

[소스 코드 및 실행 방법](./prj/site01)

### Grading — 성적 조회 시스템

- CSV 및 Excel 성적 데이터 처리
- 출석 점수, 총점, 순위 및 등급 자동 산출
- SQLite 기반 성적 데이터 저장 및 조회
- 등급별 분포 및 총점 분포 시각화
- 학번과 이름을 이용한 개별 성적 조회
- 원본 데이터 변경 감지 및 자동 갱신

[소스 코드 및 실행 방법](./prj/grading)

## 3. 저장소 구조

```text
.
├── README.md
└── prj/
    ├── tetris/
    ├── site01/
    └── grading/
```

## 4. 개발 환경

| 구분 | 사용 기술 및 도구 |
|---|---|
| 운영체제 | WSL (Ubuntu) |
| 프로그래밍 언어 | Python, JavaScript |
| 프론트엔드 | HTML, CSS, Vite |
| 데이터 처리 | Pandas |
| 데이터베이스 | SQLite |
| 웹 애플리케이션 | Streamlit |
| 패키지 관리 | uv, npm |
| 버전 관리 | Git, GitHub |
| AI 개발 도구 | Hermes |

## 5. 실습 목적

- WSL 기반 Linux 개발 환경 구축
- Git 및 GitHub를 활용한 소스 코드 관리
- uv를 활용한 Python 프로젝트 및 의존성 관리
- AI 도구를 활용한 애플리케이션 개발
- 데이터 처리, 저장, 조회 및 시각화 구현

각 프로젝트의 상세 기능과 실행 방법은 해당 디렉터리의 README.md를 참고해 주세요.
