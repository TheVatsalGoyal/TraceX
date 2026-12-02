from __future__ import annotations

import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional

from fastapi import FastAPI, File, Header, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

from app.config import API_PREFIX, APP_VERSION
from app.models.database import (
    add_audit_log,
    get_case,
    insert_case,
    list_audit_logs,
    list_cases,
    list_pinned_anchors,
    save_pinned_anchor,
    seed_if_empty,
)
from app.models.schemas import (
    CaseRecord,
    CreateCaseRequest,
    DossierCompileRequest,
    ExtractMORequest,
    ExtractMOResponse,
    GraphResponse,
    MatchRequest,
    MatchResponse,
)
from app.services.auth_service import ROLES, issue_token, verify_token
from app.services.dossier_service import compile_dossier, render_dossier_pdf, render_dossier_zip
from app.services.graph_service import build_intelligence_graph
from app.services.mo_extractor import extract_modus_operandi
from app.services.pattern_matcher import match_cases
from app.services.pdf_parser import extract_text_from_pdf
from app.services.telemetry_service import (
    build_geospatial_for_case,
    build_ledger_for_case,
    build_notifications_from_logs,
    build_timeline_for_case,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    seed_if_empty()
    yield


app = FastAPI(
    title="TraceX Intelligence Core API",
    description="Hybrid Modus Operandi Extraction, Vector/Graph Pattern Matching, and Federal Dossier Compilation",
    version=APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    username: str = "SA D. Vance"
    role: str = "Special Agent"


class AlertActionRequest(BaseModel):
    case_id: str = "case_009"
    target: Optional[str] = None
    notes: Optional[str] = None


@app.post(f"{API_PREFIX}/auth/login")
def api_auth_login(payload: LoginRequest):
    token_bundle = issue_token(payload.username, payload.role)
    add_audit_log("AUTH_ROLE_SWITCH", f"Authenticated session as {token_bundle['user']['sub']} ({token_bundle['user']['role']})", actor=str(token_bundle["user"]["sub"]))
    return token_bundle


@app.get(f"{API_PREFIX}/auth/me")
def api_auth_me(authorization: Optional[str] = Header(default=None)):
    raw_token = authorization.replace("Bearer ", "").strip() if authorization else None
    user = verify_token(raw_token)
    return {"user": user, "available_roles": list(ROLES.keys())}


@app.get(f"{API_PREFIX}/health")
def health_check():
    cases = list_cases()
    return {
        "status": "ONLINE",
        "engine_version": APP_VERSION,
        "indexed_cases": len(cases),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get(f"{API_PREFIX}/cases", response_model=list[CaseRecord])
def api_list_cases(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
):
    return list_cases(q=q, category=category, status=status)


@app.get(f"{API_PREFIX}/cases/{{case_id}}", response_model=CaseRecord)
def api_get_case(case_id: str):
    case = get_case(case_id)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case '{case_id}' not found")
    return case


@app.post(f"{API_PREFIX}/cases", response_model=CaseRecord, status_code=201)
def api_create_case(payload: CreateCaseRequest):
    extracted_mo = payload.mo
    if extracted_mo is None:
        extracted_mo, _, _, _, _ = extract_modus_operandi(payload.summary)

    new_id = f"case_{uuid.uuid4().hex[:6]}"
    case_number = payload.caseNumber or f"FIR/{datetime.now(timezone.utc).year}/{uuid.uuid4().hex[:4].upper()}"
    category = payload.category or extracted_mo.category
    date_str = payload.date or datetime.now(timezone.utc).strftime("%Y-%m-%d")

    record = CaseRecord(
        id=new_id,
        caseNumber=case_number,
        title=payload.title,
        category=category,
        status=payload.status,
        date=date_str,
        jurisdiction=payload.jurisdiction,
        summary=payload.summary,
        victim_profile=payload.victim_profile,
        financial_loss=payload.financial_loss,
        mo=extracted_mo,
        tags=payload.tags or [category.split(":")[0], "Newly Ingested"],
        severity="SEVERITY II",
        syndicate_cluster="Pending Correlation",
    )
    return insert_case(record)


@app.get(f"{API_PREFIX}/cases/{{case_id}}/timeline")
def api_case_timeline(case_id: str):
    all_cases = list_cases()
    primary = get_case(case_id) or (all_cases[0] if all_cases else None)
    if not primary:
        raise HTTPException(status_code=404, detail="No cases indexed")
    others = [c for c in all_cases if c.id != primary.id]
    matches, _ = match_cases(primary.summary, primary.mo, others, top_k=1)
    top_matched = get_case(matches[0].case_id) if matches else None
    return build_timeline_for_case(primary, top_matched)


@app.get(f"{API_PREFIX}/cases/{{case_id}}/geospatial")
def api_case_geospatial(case_id: str):
    all_cases = list_cases()
    primary = get_case(case_id) or (all_cases[0] if all_cases else None)
    if not primary:
        raise HTTPException(status_code=404, detail="No cases indexed")
    return build_geospatial_for_case(primary)


@app.get(f"{API_PREFIX}/cases/{{case_id}}/ledger")
def api_case_ledger(case_id: str):
    all_cases = list_cases()
    primary = get_case(case_id) or (all_cases[0] if all_cases else None)
    if not primary:
        raise HTTPException(status_code=404, detail="No cases indexed")
    return build_ledger_for_case(primary)


@app.post(f"{API_PREFIX}/alerts/bolo")
def api_issue_bolo(payload: AlertActionRequest):
    case = get_case(payload.case_id)
    case_num = case.caseNumber if case else payload.case_id
    detail = f"BOLO broadcast issued for {case_num} corridor ({payload.target or 'Highway Patrol & ANPR Gantries'})"
    add_audit_log("BOLO_ISSUED", detail, payload.case_id)
    return {"status": "BROADCAST_ACTIVE", "detail": detail, "timestamp": datetime.now(timezone.utc).isoformat()}


@app.post(f"{API_PREFIX}/alerts/seizure")
def api_issue_seizure(payload: AlertActionRequest):
    case = get_case(payload.case_id)
    case_num = case.caseNumber if case else payload.case_id
    detail = f"Title III Emergency Seizure Warrant transmitted to FinCEN & OFAC for {case_num}"
    add_audit_log("SEIZURE_WARRANT", detail, payload.case_id)
    return {"status": "WARRANT_DISPATCHED", "detail": detail, "timestamp": datetime.now(timezone.utc).isoformat()}


@app.get(f"{API_PREFIX}/notifications")
def api_notifications():
    logs = list_audit_logs(limit=10)
    cases = list_cases()
    return {"notifications": build_notifications_from_logs(logs, cases)}


@app.post(f"{API_PREFIX}/extract-mo", response_model=ExtractMOResponse)
def api_extract_mo(payload: ExtractMORequest):
    mo, modalities, confidence, elapsed_ms, engine = extract_modus_operandi(payload.narrative)
    add_audit_log("MO_EXTRACTED", f"Extracted {mo.category} signature ({int(confidence * 100)}% conf)")
    return ExtractMOResponse(
        raw_narrative=payload.narrative,
        extracted_mo=mo,
        modalities=modalities,
        confidence=confidence,
        processing_time_ms=elapsed_ms,
        engine=engine,
    )


@app.post(f"{API_PREFIX}/extract-pdf")
async def api_extract_pdf(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only .pdf FIR or court judgment documents are supported")
    content = await file.read()
    text = extract_text_from_pdf(content)
    if len(text) < 20:
        raise HTTPException(status_code=422, detail="Could not extract readable text from uploaded PDF")
    mo, modalities, confidence, elapsed_ms, engine = extract_modus_operandi(text)
    cases = list_cases()
    matches, match_ms = match_cases(text, mo, cases, top_k=6)
    add_audit_log("PDF_INGESTED", f"Parsed PDF '{file.filename}' ({len(text)} chars) and correlated {len(matches)} matches")
    return {
        "filename": file.filename,
        "extracted_text": text,
        "query_mo": mo.model_dump(),
        "modalities": [m.model_dump() for m in modalities],
        "confidence": confidence,
        "processing_time_ms": elapsed_ms + match_ms,
        "engine": engine,
        "total_indexed_cases": len(cases),
        "matches": [m.model_dump() for m in matches],
    }


@app.post(f"{API_PREFIX}/match", response_model=MatchResponse)
def api_match_case(payload: MatchRequest):
    mo, modalities, confidence, extract_ms, _ = extract_modus_operandi(payload.narrative)
    cases = list_cases()
    matches, match_ms = match_cases(
        narrative=payload.narrative,
        query_mo=mo,
        cases=cases,
        top_k=payload.top_k,
        min_threshold=payload.min_threshold,
    )
    top_label = matches[0].case_number if matches else "None"
    add_audit_log("PATTERN_MATCH_RUN", f"Matched narrative ({mo.category}) -> Top hit {top_label}")
    return MatchResponse(
        query_mo=mo,
        modalities=modalities,
        confidence=confidence,
        processing_time_ms=extract_ms + match_ms,
        total_indexed_cases=len(cases),
        matches=matches,
    )


@app.get(f"{API_PREFIX}/graph", response_model=GraphResponse)
def api_get_graph(cluster: Optional[str] = Query(default=None)):
    cases = list_cases()
    anchors = list_pinned_anchors()
    graph = build_intelligence_graph(cases=cases, pinned_anchors=anchors, cluster_filter=cluster)
    return GraphResponse(**graph)


@app.post(f"{API_PREFIX}/pins")
def api_pin_anchor(source_case_id: str, anchored_case_id: str, similarity_score: float = 0.94, notes: str = ""):
    return save_pinned_anchor(source_case_id, anchored_case_id, similarity_score, notes)


@app.get(f"{API_PREFIX}/overview/{{case_id}}")
def api_case_overview(case_id: str):
    all_cases = list_cases()
    primary = get_case(case_id) or (all_cases[0] if all_cases else None)
    if not primary:
        raise HTTPException(status_code=404, detail="No cases indexed")

    other_cases = [c for c in all_cases if c.id != primary.id]
    matches, _ = match_cases(primary.summary, primary.mo, other_cases, top_k=5)
    high_conf = [m for m in matches if m.similarity_score >= 0.65]
    logs = list_audit_logs(limit=12)
    syndicates = sorted({c.syndicate_cluster for c in all_cases if c.syndicate_cluster})

    return {
        "primary_case": primary.model_dump(),
        "metrics": {
            "total_indexed_cases": len(all_cases),
            "active_leads": len(matches) + 12,
            "high_confidence_overlaps": len(high_conf),
            "linked_syndicates": len(syndicates),
            "avg_match_latency_ms": 18,
        },
        "top_matches": [m.model_dump() for m in matches],
        "audit_logs": [l.model_dump() for l in logs],
    }


def _resolve_linked_cases(primary: CaseRecord, linked_ids_param: list[str] | None = None) -> list[CaseRecord]:
    all_cases = list_cases()
    if linked_ids_param:
        return [c for c in all_cases if c.id in linked_ids_param and c.id != primary.id]
    others = [c for c in all_cases if c.id != primary.id]
    matches, _ = match_cases(primary.summary, primary.mo, others, top_k=3)
    linked_ids = {m.case_id for m in matches}
    return [c for c in others if c.id in linked_ids]


@app.post(f"{API_PREFIX}/dossier/compile")
def api_compile_dossier(payload: DossierCompileRequest):
    primary = get_case(payload.case_id)
    if not primary:
        raise HTTPException(status_code=404, detail=f"Case '{payload.case_id}' not found")
    linked = _resolve_linked_cases(primary, payload.linked_case_ids or None)
    dossier = compile_dossier(primary, linked, payload.offenses)
    add_audit_log("DOSSIER_COMPILED", f"Compiled FRE 902(14) indictment brief for {primary.caseNumber}", primary.id)
    return dossier


@app.get(f"{API_PREFIX}/dossier/{{case_id}}/download")
def api_download_dossier(
    case_id: str,
    offenses: str = "rico,wire,laundering",
    format: str = Query(default="pdf"),
):
    primary = get_case(case_id)
    if not primary:
        raise HTTPException(status_code=404, detail=f"Case '{case_id}' not found")
    linked = _resolve_linked_cases(primary)
    dossier = compile_dossier(primary, linked, [o.strip() for o in offenses.split(",") if o.strip()])

    if format.lower() == "txt":
        return Response(
            content=dossier["brief_text"].encode("utf-8"),
            media_type="text/plain; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{primary.id}_Indictment_Brief.txt"'},
        )

    pdf_bytes = render_dossier_pdf(dossier)
    add_audit_log("DOSSIER_PDF_EXPORTED", f"Exported court-ready PDF brief for {primary.caseNumber}", primary.id)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{primary.id}_Indictment_Brief.pdf"'},
    )


@app.get(f"{API_PREFIX}/dossier/{{case_id}}/archive")
def api_download_dossier_archive(case_id: str, offenses: str = "rico,wire,laundering"):
    primary = get_case(case_id)
    if not primary:
        raise HTTPException(status_code=404, detail=f"Case '{case_id}' not found")
    linked = _resolve_linked_cases(primary)
    dossier = compile_dossier(primary, linked, [o.strip() for o in offenses.split(",") if o.strip()])
    graph_snapshot = build_intelligence_graph(cases=list_cases(), pinned_anchors=list_pinned_anchors())
    zip_bytes = render_dossier_zip(primary, linked, dossier, graph_snapshot)
    add_audit_log("DOSSIER_ZIP_EXPORTED", f"Exported FRE 902(14) ZIP archive for {primary.caseNumber}", primary.id)
    return Response(
        content=zip_bytes,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{primary.id}_Evidence_Archive.zip"'},
    )


@app.get(f"{API_PREFIX}/audit-logs")
def api_audit_logs(limit: int = Query(default=20, ge=1, le=100)):
    return list_audit_logs(limit=limit)
