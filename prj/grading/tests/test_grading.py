import sys
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from grading import calculate_grades, attendance_score


def test_attendance_score_uses_absence_bands():
    assert [attendance_score(n) for n in [0, 1, 2, 3, 4, 5, 6, 12]] == [10, 10, 8, 8, 6, 6, 0, 0]


def test_total_rank_and_mandatory_f_are_calculated():
    source = pd.DataFrame([
        {"sid": "001", "name": "가", "dept": "A", "mid": 40, "fin": 40, "absent": 6, "hw": 10},
        {"sid": "002", "name": "나", "dept": "A", "mid": 30, "fin": 30, "absent": 0, "hw": 0},
        {"sid": "003", "name": "다", "dept": "A", "mid": 35, "fin": 35, "absent": 0, "hw": 10},
    ])
    result = calculate_grades(source).set_index("sid")
    assert result.loc["001", "total"] == 90
    assert result.loc["001", "rank"] == 1
    assert result.loc["001", "grade"] == "F"
    assert result.loc["002", "grade"] == "F"
    assert result.loc["003", "grade"] == "B"
    with pytest.raises(ValueError, match="sid must be non-empty and unique"):
        calculate_grades(pd.DataFrame([
            {"sid": "bad", "name": "가", "dept": "A", "mid": 10, "fin": 10, "absent": 0, "hw": 1},
            {"sid": "bad", "name": "나", "dept": "A", "mid": 10, "fin": 10, "absent": 0, "hw": 1},
        ]))


def test_database_import_and_lookup_round_trip(tmp_path):
    from grading import import_source_to_database, load_grades

    csv_path = tmp_path / "scr.csv"
    db_path = tmp_path / "stat2030.db"
    pd.DataFrame([{"sid": "001", "name": "가", "dept": "A", "mid": 30, "fin": 30, "absent": 1, "hw": 10}]).to_csv(csv_path, index=False)
    assert import_source_to_database(csv_path, db_path) == 1
    loaded = load_grades(db_path)
    assert loaded.loc[0, "sid"] == "001"
    assert loaded.loc[0, "total"] == 80


def test_percentile_cutoffs_respect_caps_without_forced_fails():
    source = pd.DataFrame([
        {"sid": f"{i:03}", "name": f"학생{i}", "dept": "A", "mid": 40-i % 40, "fin": 0, "absent": 0, "hw": 10}
        for i in range(100)
    ])
    result = calculate_grades(source)
    counts = result.grade.value_counts()
    assert counts.get("A", 0) == 30
    assert counts.get("B", 0) == 40
    assert counts.get("C", 0) == 25
    assert counts.get("F", 0) == 5
