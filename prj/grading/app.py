import hashlib
import sqlite3

import pandas as pd
import streamlit as st

from grading import DATA_PATH, DB_PATH, import_source_to_database, load_grades

st.set_page_config(page_title="STAT2030 성적 조회", page_icon="📊", layout="wide")

MESSAGES = {
    "A": "훌륭한 성과입니다! 꾸준한 노력의 결과예요. 지금의 좋은 흐름을 이어가며 더 큰 목표에도 도전해 보세요.",
    "B": "좋은 결과를 얻었습니다! 탄탄한 실력을 보여주었어요. 조금 더 다듬으면 다음 단계로 도약할 수 있습니다.",
    "C": "한 학기 동안 수고 많았습니다. 이번 결과를 발판 삼아 취약한 부분을 하나씩 보완하면 분명 더 성장할 수 있어요.",
    "F": "이번 결과가 아쉽더라도 여러분의 가능성이 줄어드는 것은 아닙니다. 충분히 쉬고, 작은 목표부터 다시 시작해 봐요. 응원합니다!",
}


def ensure_data_ready() -> pd.DataFrame:
    """Create schema and import/re-import when the input file changes."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if DATA_PATH.exists():
        digest = hashlib.sha256(DATA_PATH.read_bytes()).hexdigest()
        marker = DB_PATH.with_suffix(".source.sha256")
        current_digest = marker.read_text().strip() if marker.exists() else None
        if not DB_PATH.exists() or DB_PATH.stat().st_size == 0 or current_digest != digest:
            import_source_to_database(DATA_PATH, DB_PATH)
            marker.write_text(digest)
    elif not DB_PATH.exists() or DB_PATH.stat().st_size == 0:
        with sqlite3.connect(DB_PATH) as connection:
            connection.execute(
                """CREATE TABLE IF NOT EXISTS grades (
                    sid TEXT PRIMARY KEY, name TEXT NOT NULL, dept TEXT,
                    mid REAL NOT NULL, fin REAL NOT NULL, absent REAL NOT NULL,
                    hw REAL NOT NULL, att INTEGER NOT NULL, total REAL NOT NULL,
                    rank INTEGER NOT NULL, grade TEXT NOT NULL
                )"""
            )
    return load_grades(DB_PATH)


def reset_search() -> None:
    st.session_state["search_result"] = None
    st.session_state["sid_input"] = ""
    st.session_state["name_input"] = ""


grades = ensure_data_ready()
st.title("STAT2030 성적 조회 시스템")
st.caption("학생 정보를 조회하고 성적 분포를 확인할 수 있습니다.")

if grades.empty:
    st.info(f"데이터가 아직 없습니다. {DATA_PATH}에 scr.csv 또는 엑셀 파일을 추가한 뒤 앱을 다시 실행하세요.")
else:
    chart_col, hist_col = st.columns(2)
    with chart_col:
        st.subheader("등급별 분포")
        distribution = grades["grade"].value_counts().reindex(["A", "B", "C", "F"], fill_value=0)
        st.bar_chart(distribution.rename_axis("등급").rename("학생 수"))
    with hist_col:
        st.subheader("총점 분포")
        bins = pd.cut(grades["total"], bins=[-1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], right=True)
        histogram = bins.value_counts().sort_index()
        st.bar_chart(histogram.rename_axis("총점 구간").rename("학생 수"))

if "search_result" not in st.session_state:
    st.session_state["search_result"] = None

st.subheader("개별 성적 조회")
with st.form("lookup_form"):
    id_col, name_col = st.columns(2)
    with id_col:
        st.text_input("학번", key="sid_input", placeholder="학번 입력")
    with name_col:
        st.text_input("이름", key="name_input", placeholder="이름 입력")
    submitted = st.form_submit_button("조회", type="primary")

if submitted:
    sid = st.session_state["sid_input"].strip()
    name = st.session_state["name_input"].strip()
    found = grades[(grades["sid"].astype(str) == sid) & (grades["name"].astype(str) == name)]
    if not sid or not name:
        st.session_state["search_result"] = None
        st.warning("학번과 이름을 모두 입력해 주세요.")
    elif found.empty:
        st.session_state["search_result"] = None
        st.error("입력한 학번과 이름에 해당하는 학생을 찾을 수 없습니다.")
    else:
        st.session_state["search_result"] = found.iloc[0].to_dict()

student = st.session_state.get("search_result")
if student:
    st.divider()
    st.subheader("조회 결과")
    labels = ["학번", "이름", "중간", "기말", "출석", "과제", "총점", "순위", "등급"]
    values = [student["sid"], student["name"], student["mid"], student["fin"], student["att"], student["hw"], student["total"], student["rank"], student["grade"]]
    columns = st.columns(len(labels))
    for column, label, value in zip(columns, labels, values):
        column.metric(label, value)
    st.info(MESSAGES.get(student["grade"], MESSAGES["F"]))
    st.button("조회 완료", on_click=reset_search)
