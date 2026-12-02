from __future__ import annotations

import math
import re
import time
from collections import Counter
from typing import Dict, List, Set

from app.models.schemas import (
    CaseMatchResult,
    CaseRecord,
    ForensicMatrixRow,
    MatchBreakdown,
    MatchedSignature,
    ModusOperandi,
)

_STOPWORDS = {
    "the", "and", "for", "with", "that", "from", "this", "into", "were", "was",
    "had", "have", "has", "her", "his", "she", "him", "their", "they", "over",
    "via", "under", "using", "used", "about", "after", "within", "during", "upon",
    "case", "victim", "suspect", "also", "all", "are", "not", "but", "who",
}

_FORENSIC_MARKERS = [
    "thermite", "barium nitrate", "magnesium", "14.8 mhz", "rf jam", "jamming",
    "phosphorus", "arson", "vin", "respirator", "cbrn", "monero", "xmr", "tron",
    "usdt", "peel", "molybdenum", "vault", "armored", "flatbed", "haptic", "silence",
    "digital arrest", "cbi", "fedex", "dhl", "mdma", "narcotics", "aadhaar",
    "skype", "whatsapp", "zoom", "supreme court", "warrant", "pmla", "rbi", "rtgs",
    "mule", "trai", "ncb", "enforcement directorate", "police station", "backdrop",
    "ghost vendor", "sap", "gstin", "weighbridge", "ingot", "bullion", "erp",
    "apk", "anydesk", "screen", "otp", "9:30 pm", "electricity", "gas", "telegram",
    "hotel", "merchant task", "credit score", "watch", "horology", "boutique",
]


def _tokenize(text: str) -> List[str]:
    tokens = re.findall(r"[a-z0-9.]+", text.lower())
    filtered = [t for t in tokens if len(t) > 2 and t not in _STOPWORDS]
    bigrams = [f"{filtered[i]}_{filtered[i + 1]}" for i in range(len(filtered) - 1)]
    return filtered + bigrams


def _case_document_text(case: CaseRecord) -> str:
    mo = case.mo
    parts = [
        case.title,
        case.category,
        case.summary,
        mo.pretext,
        mo.target_profile,
        mo.psychological_lever,
        mo.financial_instrument,
        " ".join(mo.contact_channel),
        " ".join(mo.coercion_sequence),
        " ".join(mo.impersonated_entities),
        " ".join(mo.key_artifacts),
        " ".join(mo.signature_phrases),
        " ".join(case.tags),
    ]
    return " ".join(parts)


def _mo_to_text(narrative: str, mo: ModusOperandi) -> str:
    parts = [
        narrative,
        mo.category,
        mo.pretext,
        mo.target_profile,
        mo.psychological_lever,
        mo.financial_instrument,
        " ".join(mo.contact_channel),
        " ".join(mo.coercion_sequence),
        " ".join(mo.impersonated_entities),
        " ".join(mo.key_artifacts),
        " ".join(mo.signature_phrases),
    ]
    return " ".join(parts)


def _extract_marker_set(text: str) -> Set[str]:
    lower = text.lower()
    return {m for m in _FORENSIC_MARKERS if m in lower}


def _jaccard_soft(a: Set[str], b: Set[str]) -> float:
    if not a and not b:
        return 0.0
    if not a or not b:
        return 0.0
    inter = len(a & b)
    union = len(a | b)
    return inter / union if union else 0.0


def _cosine_tfidf(vec_a: Dict[str, float], vec_b: Dict[str, float]) -> float:
    if not vec_a or not vec_b:
        return 0.0
    common = set(vec_a.keys()) & set(vec_b.keys())
    dot = sum(vec_a[k] * vec_b[k] for k in common)
    norm_a = math.sqrt(sum(v * v for v in vec_a.values()))
    norm_b = math.sqrt(sum(v * v for v in vec_b.values()))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def _build_matrix_rows(query_mo: ModusOperandi, query_text: str, candidate: CaseRecord) -> List[ForensicMatrixRow]:
    qt = query_text.lower()
    ct = _case_document_text(candidate).lower()
    rows: List[ForensicMatrixRow] = []

    if "Breach" in query_mo.category or "Breach" in candidate.category:
        # Tactical Breach Matrix
        def _align(markers: list[str]) -> str:
            qh = sum(1 for m in markers if m in qt)
            ch = sum(1 for m in markers if m in ct)
            if qh > 0 and ch > 0:
                return "DIRECT MATCH"
            if qh > 0 or ch > 0:
                return "PARTIAL"
            return "DISTINCT"

        rows.append(ForensicMatrixRow(
            dimension="Breaching Vector",
            active_telemetry=next((a for a in query_mo.key_artifacts if "thermite" in a.lower()), query_mo.pretext[:48]),
            candidate_telemetry=next((a for a in candidate.mo.key_artifacts if "thermite" in a.lower() or "torch" in a.lower()), candidate.mo.pretext[:48]),
            alignment=_align(["thermite", "barium", "magnesium", "torch", "lance"]),
        ))
        rows.append(ForensicMatrixRow(
            dimension="RF Countermeasures",
            active_telemetry="14.8 MHz RF jamming sweep" if "14.8" in qt or "jam" in qt else ", ".join(query_mo.contact_channel[:2]),
            candidate_telemetry="14.8 MHz RF signal suppression" if "14.8" in ct or "jam" in ct else ", ".join(candidate.mo.contact_channel[:2]),
            alignment=_align(["14.8", "rf jam", "jamming", "gsm"]),
        ))
        rows.append(ForensicMatrixRow(
            dimension="Vehicle / Trace Disposal",
            active_telemetry="Phosphorus vehicle arson" if ("arson" in qt or "torched" in qt or "phosphorus" in qt) else "No vehicle arson noted",
            candidate_telemetry=next((a for a in candidate.mo.key_artifacts if "phosphorus" in a.lower() or "torch" in a.lower() or "burn" in a.lower()), candidate.mo.coercion_sequence[-1][:48] if candidate.mo.coercion_sequence else "Standard egress"),
            alignment=_align(["phosphorus", "arson", "torched", "burned", "vin"]),
        ))
        rows.append(ForensicMatrixRow(
            dimension="Operator Comms Protocol",
            active_telemetry="Zero verbal chatter / Haptic cues" if ("zero verbal" in qt or "silence" in qt or "haptic" in qt) else ", ".join(query_mo.contact_channel[:2]),
            candidate_telemetry=", ".join(candidate.mo.contact_channel[:2]) or "Tactical comms",
            alignment=_align(["zero", "silence", "hand signal", "haptic", "respirator"]),
        ))
        rows.append(ForensicMatrixRow(
            dimension="Laundering Channel",
            active_telemetry=query_mo.financial_instrument[:52],
            candidate_telemetry=candidate.mo.financial_instrument[:52],
            alignment="DIRECT MATCH" if ("monero" in qt and "monero" in ct) or ("crypto" in qt and "crypto" in ct) else "PARTIAL",
        ))
    else:
        q_ent = set(e.lower() for e in query_mo.impersonated_entities)
        c_ent = set(e.lower() for e in candidate.mo.impersonated_entities)
        q_chan = set(c.lower() for c in query_mo.contact_channel)
        c_chan = set(c.lower() for c in candidate.mo.contact_channel)

        rows.append(ForensicMatrixRow(
            dimension="Primary Pretext",
            active_telemetry=query_mo.pretext[:54],
            candidate_telemetry=candidate.mo.pretext[:54],
            alignment="DIRECT MATCH" if _jaccard_soft(set(_tokenize(query_mo.pretext)), set(_tokenize(candidate.mo.pretext))) > 0.18 else "PARTIAL",
        ))
        rows.append(ForensicMatrixRow(
            dimension="Contact Vector",
            active_telemetry=", ".join(query_mo.contact_channel[:2])[:54],
            candidate_telemetry=", ".join(candidate.mo.contact_channel[:2])[:54],
            alignment="DIRECT MATCH" if (q_chan & c_chan) or any(w in ct for w in ["skype", "whatsapp", "voip", "telegram", "apk"] if w in qt) else "DISTINCT",
        ))
        rows.append(ForensicMatrixRow(
            dimension="Impersonated Agency",
            active_telemetry=", ".join(query_mo.impersonated_entities[:2])[:54],
            candidate_telemetry=", ".join(candidate.mo.impersonated_entities[:2])[:54],
            alignment="DIRECT MATCH" if (q_ent & c_ent) else ("PARTIAL" if any(k in ct for k in ["cbi", "supreme", "rbi", "fedex", "shell"] if k in qt) else "DISTINCT"),
        ))
        rows.append(ForensicMatrixRow(
            dimension="Key Forensic Artifact",
            active_telemetry=(query_mo.key_artifacts[0] if query_mo.key_artifacts else "Narrative marker")[:54],
            candidate_telemetry=(candidate.mo.key_artifacts[0] if candidate.mo.key_artifacts else "Case marker")[:54],
            alignment="DIRECT MATCH" if any(k in ct for k in ["warrant", "gstin", "weighbridge", "apk", "backdrop"] if k in qt) else "PARTIAL",
        ))
        rows.append(ForensicMatrixRow(
            dimension="Financial Rail",
            active_telemetry=query_mo.financial_instrument[:54],
            candidate_telemetry=candidate.mo.financial_instrument[:54],
            alignment="DIRECT MATCH" if any(k in ct for k in ["rtgs", "mule", "usdt", "bullion", "monero", "upi"] if k in qt) else "DISTINCT",
        ))
    return rows


def match_cases(
    narrative: str,
    query_mo: ModusOperandi,
    cases: List[CaseRecord],
    top_k: int = 6,
    min_threshold: float = 0.0,
) -> tuple[List[CaseMatchResult], int]:
    start = time.perf_counter()
    if not cases:
        return [], 1

    docs_tokens: List[List[str]] = [_tokenize(_case_document_text(c)) for c in cases]
    query_full_text = _mo_to_text(narrative, query_mo)
    query_tokens = _tokenize(query_full_text)

    # Compute IDF across all cases + query
    df: Counter[str] = Counter()
    all_docs = docs_tokens + [query_tokens]
    for tok_list in all_docs:
        for tok in set(tok_list):
            df[tok] += 1
    n_docs = len(all_docs)
    idf: Dict[str, float] = {tok: math.log((1 + n_docs) / (1 + count)) + 1.0 for tok, count in df.items()}

    def _tfidf_vec(tokens: List[str]) -> Dict[str, float]:
        tf = Counter(tokens)
        total = max(1, len(tokens))
        return {tok: (cnt / total) * idf.get(tok, 1.0) for tok, cnt in tf.items()}

    q_vec = _tfidf_vec(query_tokens)
    q_markers = _extract_marker_set(query_full_text)
    q_entities = {t for e in query_mo.impersonated_entities for t in _tokenize(e) if "_" not in t}
    q_fin = {t for t in _tokenize(query_mo.financial_instrument) if "_" not in t}
    q_tactics = {t for s in query_mo.coercion_sequence + query_mo.contact_channel + [query_mo.pretext] for t in _tokenize(s) if "_" not in t}

    results: List[CaseMatchResult] = []
    for idx, case in enumerate(cases):
        c_vec = _tfidf_vec(docs_tokens[idx])
        c_full_text = _case_document_text(case)
        c_markers = _extract_marker_set(c_full_text)
        c_entities = {t for e in case.mo.impersonated_entities for t in _tokenize(e) if "_" not in t}
        c_fin = {t for t in _tokenize(case.mo.financial_instrument) if "_" not in t}
        c_tactics = {t for s in case.mo.coercion_sequence + case.mo.contact_channel + [case.mo.pretext] for t in _tokenize(s) if "_" not in t}

        raw_cos = _cosine_tfidf(q_vec, c_vec)
        # Calibrate TF-IDF cosine into investigative confidence scale while preserving exact ranking
        semantic_score = min(0.99, math.sqrt(max(0.0, raw_cos)) * 1.18) if raw_cos > 0 else 0.0

        tactic_overlap = min(0.99, _jaccard_soft(q_tactics, c_tactics) * 1.85)
        marker_jaccard = _jaccard_soft(q_markers, c_markers)
        artifact_score = min(0.99, marker_jaccard * 1.45)
        entity_score = min(0.99, _jaccard_soft(q_entities, c_entities) * 1.45)
        financial_score = min(0.99, _jaccard_soft(q_fin, c_fin) * 1.55)

        same_category_bonus = 0.08 if query_mo.category == case.category else 0.0

        composite = (
            0.36 * semantic_score
            + 0.24 * tactic_overlap
            + 0.18 * artifact_score
            + 0.12 * entity_score
            + 0.10 * financial_score
            + same_category_bonus
        )
        composite = round(min(0.988, max(0.05, composite)), 3)

        if composite < min_threshold:
            continue

        shared_markers = sorted(q_markers & c_markers)
        matched_sigs: List[MatchedSignature] = []
        for marker in shared_markers[:5]:
            matched_sigs.append(
                MatchedSignature(
                    type="forensic_marker",
                    value=marker.upper() if len(marker) <= 5 else marker.title(),
                    confidence=round(min(0.98, 0.78 + 0.2 * marker_jaccard), 2),
                )
            )
        if not matched_sigs and query_mo.category == case.category:
            matched_sigs.append(MatchedSignature(type="category", value=case.category, confidence=0.82))

        matrix_rows = _build_matrix_rows(query_mo, query_full_text, case)

        shared_preview = ", ".join(m.value for m in matched_sigs[:3]) or case.category
        summary_note = f"Shared forensic markers: {shared_preview}."

        results.append(
            CaseMatchResult(
                case_id=case.id,
                case_number=case.caseNumber,
                title=case.title,
                date=case.date,
                jurisdiction=case.jurisdiction,
                status=case.status,
                category=case.category,
                similarity_score=composite,
                breakdown=MatchBreakdown(
                    semantic=round(semantic_score, 3),
                    tactic_overlap=round(tactic_overlap, 3),
                    artifact_match=round(artifact_score, 3),
                    entity_match=round(entity_score, 3),
                    financial_match=round(financial_score, 3),
                ),
                matched_signatures=matched_sigs,
                matrix_rows=matrix_rows,
                summary_note=summary_note,
            )
        )

    results.sort(key=lambda r: r.similarity_score, reverse=True)
    elapsed_ms = max(5, int((time.perf_counter() - start) * 1000))
    return results[:top_k], elapsed_ms
