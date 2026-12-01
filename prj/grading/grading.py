from __future__ import annotations

import math
import sqlite3
from pathlib import Path

import pandas as pd

PROJECT_DIR = Path(__file__).resolve().parent
DATA_PATH = PROJECT_DIR / "data" / "scr.csv"
DB_PATH = PROJECT_DIR / "stat2030.db"
REQUIRED_COLUMNS = ["sid", "name", "dept", "mid", "fin", "absent", "hw"]


def attendance_score(absent: int | float) -> int:
    """Return attendance points (out of 10) for the absence count."""
    if pd.isna(absent) or absent < 0:
        raise ValueError("absent must be a non-negative number")
    if absent <= 1:
        return 10
    if absent <= 3:
        return 8
    if absent <= 5:
        return 6
    return 0


def calculate_grades(frame: pd.DataFrame) -> pd.DataFrame:
    """Add att, total, rank and percentile grades to source student records.

    Percentile cutoffs are allocated separately within A/B/C; forced Fs are
    applied afterward and may increase F's share above the nominal 5%.
    """
    missing = [column for column in REQUIRED_COLUMNS if column not in frame.columns]
    if missing:
        raise ValueError(f"Missing required columns: {', '.join(missing)}")
    if frame.empty:
        return frame.assign(att=pd.Series(dtype="int64"), total=pd.Series(dtype="float64"),
                            rank=pd.Series(dtype="int64"), grade=pd.Series(dtype="object"))

    result = frame.copy()
    result["sid"] = result["sid"].astype(str).str.strip()
    result["name"] = result["name"].astype(str).str.strip()
    for column in ["mid", "fin", "absent", "hw"]:
        result[column] = pd.to_numeric(result[column], errors="raise")
    if result["sid"].eq("").any() or result["sid"].duplicated().any():
        raise ValueError("sid must be non-empty and unique")
    if (result[["mid", "fin", "hw"]] < 0).any().any():
        raise ValueError("mid, fin and hw must be non-negative")
    if (result["mid"] > 40).any() or (result["fin"] > 40).any() or (result["hw"] > 10).any():
        raise ValueError("mid/fin must be at most 40 and hw at most 10")

    result["att"] = result["absent"].map(attendance_score)
    result["total"] = result["mid"] + result["fin"] + result["att"] + result["hw"]
    result = result.sort_values(["total", "sid"], ascending=[False, True], kind="stable").reset_index(drop=True)
    result["rank"] = range(1, len(result) + 1)

    size = len(result)
    a_end = math.floor(size * 0.30)
    b_end = math.floor(size * 0.70)
    c_end = math.floor(size * 0.95)
    grades = ["A"] * a_end + ["B"] * (b_end - a_end) + ["C"] * (c_end - b_end) + ["F"] * (size - c_end)
    result["grade"] = grades
    result.loc[(result["att"] == 0) | (result["hw"] == 0), "grade"] = "F"
    return result


def read_source(path: Path = DATA_PATH) -> pd.DataFrame:
    """Read CSV or Excel input, preserving student IDs as text."""
    suffix = path.suffix.lower()
    if suffix in {".xlsx", ".xlsm", ".xls"}:
        frame = pd.read_excel(path, dtype={"sid": str})
    elif suffix == ".csv":
        try:
            frame = pd.read_csv(path, dtype={"sid": str}, encoding="utf-8-sig")
        except UnicodeDecodeError:
            frame = pd.read_csv(path, dtype={"sid": str}, encoding="cp949")
    else:
        raise ValueError("Input file must be CSV or Excel (.xlsx/.xlsm/.xls)")
    frame.columns = [str(column).strip() for column in frame.columns]
    return calculate_grades(frame)


def initialize_database(db_path: Path = DB_PATH) -> None:
    """Create the SQLite database and grades table if they do not exist."""
    db_path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(db_path) as connection:
        connection.execute(
            """CREATE TABLE IF NOT EXISTS grades (
                sid TEXT PRIMARY KEY, name TEXT NOT NULL, dept TEXT,
                mid REAL NOT NULL, fin REAL NOT NULL, absent REAL NOT NULL,
                hw REAL NOT NULL, att INTEGER NOT NULL, total REAL NOT NULL,
                rank INTEGER NOT NULL, grade TEXT NOT NULL
            )"""
        )


def import_source_to_database(data_path: Path = DATA_PATH, db_path: Path = DB_PATH) -> int:
    """Import source records, replacing the table contents atomically."""
    frame = read_source(data_path)
    initialize_database(db_path)
    with sqlite3.connect(db_path) as connection:
        frame.to_sql("grades", connection, if_exists="replace", index=False)
        connection.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_grades_sid ON grades(sid)")
    return len(frame)


def load_grades(db_path: Path = DB_PATH) -> pd.DataFrame:
    initialize_database(db_path)
    with sqlite3.connect(db_path) as connection:
        return pd.read_sql_query("SELECT * FROM grades ORDER BY rank", connection)
