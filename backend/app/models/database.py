from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional, Dict, Any

from app.config import DB_PATH, SEED_PATH
from app.models.schemas import CaseRecord, ModusOperandi, AuditLogEntry


def get_connection(db_path: Path | None = None) -> sqlite3.Connection:
    path = db_path or DB_PATH
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: Path | None = None) -> None:
    conn = get_connection(db_path)
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS cases (
                id TEXT PRIMARY KEY,
                case_number TEXT NOT NULL,
                title TEXT NOT NULL,
                category TEXT NOT NULL,
                status TEXT NOT NULL,
                date TEXT NOT NULL,
                jurisdiction TEXT NOT NULL,
                summary TEXT NOT NULL,
                victim_profile TEXT NOT NULL,
                financial_loss TEXT NOT NULL,
                mo_json TEXT NOT NULL,
                tags_json TEXT NOT NULL,
                severity TEXT DEFAULT 'SEVERITY II',
                syndicate_cluster TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                action TEXT NOT NULL,
                case_id TEXT,
                details TEXT NOT NULL,
                actor TEXT NOT NULL DEFAULT 'SA Vance'
            );

            CREATE TABLE IF NOT EXISTS pinned_anchors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_case_id TEXT NOT NULL,
                anchored_case_id TEXT NOT NULL,
                similarity_score REAL NOT NULL,
                notes TEXT,
                created_at TEXT NOT NULL,
                UNIQUE(source_case_id, anchored_case_id)
            );
            """
        )
        conn.commit()
    finally:
        conn.close()


def _row_to_case(row: sqlite3.Row) -> CaseRecord:
    mo_dict = json.loads(row["mo_json"])
    if "category" not in mo_dict:
        mo_dict["category"] = row["category"]
    tags = json.loads(row["tags_json"])
    return CaseRecord(
        id=row["id"],
        caseNumber=row["case_number"],
        title=row["title"],
        category=row["category"],
        status=row["status"],
        date=row["date"],
        jurisdiction=row["jurisdiction"],
        summary=row["summary"],
        victim_profile=row["victim_profile"],
        financial_loss=row["financial_loss"],
        mo=ModusOperandi(**mo_dict),
        tags=tags,
        severity=row["severity"] or "SEVERITY II",
        syndicate_cluster=row["syndicate_cluster"],
    )


def seed_if_empty(db_path: Path | None = None, seed_path: Path | None = None) -> int:
    init_db(db_path)
    conn = get_connection(db_path)
    try:
        count = conn.execute("SELECT COUNT(*) FROM cases").fetchone()[0]
        if count > 0:
            return count

        sp = seed_path or SEED_PATH
        if not sp.exists():
            return 0

        raw_cases = json.loads(sp.read_text(encoding="utf-8"))
        now = datetime.now(timezone.utc).isoformat()
        for item in raw_cases:
            mo_data = item["mo"]
            if "category" not in mo_data:
                mo_data["category"] = item["category"]
            conn.execute(
                """
                INSERT INTO cases (
                    id, case_number, title, category, status, date, jurisdiction,
                    summary, victim_profile, financial_loss, mo_json, tags_json,
                    severity, syndicate_cluster, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    item["id"],
                    item["caseNumber"],
                    item["title"],
                    item["category"],
                    item["status"],
                    item["date"],
                    item["jurisdiction"],
                    item["summary"],
                    item["victim_profile"],
                    item["financial_loss"],
                    json.dumps(mo_data),
                    json.dumps(item.get("tags", [])),
                    item.get("severity", "SEVERITY II"),
                    item.get("syndicate_cluster"),
                    now,
                ),
            )
        conn.execute(
            "INSERT INTO audit_logs (timestamp, action, case_id, details, actor) VALUES (?, ?, ?, ?, ?)",
            (now, "SYSTEM_SEED", None, f"Seeded {len(raw_cases)} criminal intelligence dossiers into SQLite store.", "SYSTEM"),
        )
        conn.commit()
        return len(raw_cases)
    finally:
        conn.close()


def list_cases(
    q: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    db_path: Path | None = None,
) -> List[CaseRecord]:
    conn = get_connection(db_path)
    try:
        rows = conn.execute("SELECT * FROM cases ORDER BY date DESC, id ASC").fetchall()
        cases = [_row_to_case(r) for r in rows]
        if q:
            ql = q.strip().lower()
            cases = [
                c
                for c in cases
                if ql in c.title.lower()
                or ql in c.caseNumber.lower()
                or ql in c.summary.lower()
                or ql in c.jurisdiction.lower()
                or any(ql in t.lower() for t in c.tags)
                or any(ql in e.lower() for e in c.mo.impersonated_entities)
            ]
        if category and category.lower() != "all":
            cl = category.lower()
            cases = [c for c in cases if cl in c.category.lower()]
        if status and status.lower() != "all":
            sl = status.lower()
            cases = [c for c in cases if c.status.lower() == sl]
        return cases
    finally:
        conn.close()


def get_case(case_id: str, db_path: Path | None = None) -> Optional[CaseRecord]:
    conn = get_connection(db_path)
    try:
        row = conn.execute("SELECT * FROM cases WHERE id = ?", (case_id,)).fetchone()
        return _row_to_case(row) if row else None
    finally:
        conn.close()


def insert_case(case: CaseRecord, db_path: Path | None = None) -> CaseRecord:
    conn = get_connection(db_path)
    try:
        now = datetime.now(timezone.utc).isoformat()
        mo_dict = case.mo.model_dump()
        conn.execute(
            """
            INSERT INTO cases (
                id, case_number, title, category, status, date, jurisdiction,
                summary, victim_profile, financial_loss, mo_json, tags_json,
                severity, syndicate_cluster, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                case.id,
                case.caseNumber,
                case.title,
                case.category,
                case.status,
                case.date,
                case.jurisdiction,
                case.summary,
                case.victim_profile,
                case.financial_loss,
                json.dumps(mo_dict),
                json.dumps(case.tags),
                case.severity or "SEVERITY II",
                case.syndicate_cluster,
                now,
            ),
        )
        conn.execute(
            "INSERT INTO audit_logs (timestamp, action, case_id, details, actor) VALUES (?, ?, ?, ?, ?)",
            (now, "CASE_INGESTED", case.id, f"Ingested case {case.caseNumber}: {case.title}", "SA Vance"),
        )
        conn.commit()
        return case
    finally:
        conn.close()


def add_audit_log(action: str, details: str, case_id: Optional[str] = None, actor: str = "SA Vance", db_path: Path | None = None) -> None:
    conn = get_connection(db_path)
    try:
        now = datetime.now(timezone.utc).isoformat()
        conn.execute(
            "INSERT INTO audit_logs (timestamp, action, case_id, details, actor) VALUES (?, ?, ?, ?, ?)",
            (now, action, case_id, details, actor),
        )
        conn.commit()
    finally:
        conn.close()


def list_audit_logs(limit: int = 20, db_path: Path | None = None) -> List[AuditLogEntry]:
    conn = get_connection(db_path)
    try:
        rows = conn.execute(
            "SELECT id, timestamp, action, case_id, details, actor FROM audit_logs ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
        return [
            AuditLogEntry(
                id=r["id"],
                timestamp=r["timestamp"],
                action=r["action"],
                case_id=r["case_id"],
                details=r["details"],
                actor=r["actor"],
            )
            for r in rows
        ]
    finally:
        conn.close()


def save_pinned_anchor(source_case_id: str, anchored_case_id: str, similarity_score: float, notes: str = "", db_path: Path | None = None) -> Dict[str, Any]:
    conn = get_connection(db_path)
    try:
        now = datetime.now(timezone.utc).isoformat()
        conn.execute(
            """
            INSERT INTO pinned_anchors (source_case_id, anchored_case_id, similarity_score, notes, created_at)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(source_case_id, anchored_case_id)
            DO UPDATE SET similarity_score = excluded.similarity_score, notes = excluded.notes
            """,
            (source_case_id, anchored_case_id, similarity_score, notes, now),
        )
        conn.execute(
            "INSERT INTO audit_logs (timestamp, action, case_id, details, actor) VALUES (?, ?, ?, ?, ?)",
            (now, "MO_ANCHOR_PINNED", source_case_id, f"Pinned cold case {anchored_case_id} ({round(similarity_score * 100, 1)}% match)", "SA Vance"),
        )
        conn.commit()
        return {
            "source_case_id": source_case_id,
            "anchored_case_id": anchored_case_id,
            "similarity_score": similarity_score,
            "status": "PINNED",
        }
    finally:
        conn.close()


def list_pinned_anchors(db_path: Path | None = None) -> List[Dict[str, Any]]:
    conn = get_connection(db_path)
    try:
        rows = conn.execute("SELECT * FROM pinned_anchors ORDER BY created_at DESC").fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()
