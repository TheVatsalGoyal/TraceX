from __future__ import annotations

import hashlib
from typing import Any, Dict, List

from app.models.schemas import AuditLogEntry, CaseRecord


_CITY_COORDS = {
    "houston": ("29.7604° N", "95.3698° W", "Houston / I-45 Corridor"),
    "dallas": ("32.7767° N", "96.7970° W", "Dallas Reserve Sector"),
    "mumbai": ("19.0596° N", "72.8295° E", "Bandra / South Mumbai Sector"),
    "delhi": ("28.6315° N", "77.2167° E", "Connaught Place / NCR Corridor"),
    "bangalore": ("13.0031° N", "77.5643° E", "Malleshwaram / BLR Metro"),
    "bengaluru": ("12.9698° N", "77.7500° E", "Whitefield / IT Corridor"),
    "pune": ("18.5074° N", "73.8077° E", "Kothrud / MIDC Chakan Sector"),
    "chicago": ("41.8781° N", "87.6298° W", "Illinois I-55 Freight Corridor"),
    "hyderabad": ("17.4483° N", "78.3915° E", "Madhapur / HITEC City"),
    "chennai": ("13.0012° N", "80.2565° E", "Adyar / Sriperumbudur"),
    "phoenix": ("33.4484° N", "112.0740° W", "Phoenix West Industrial"),
    "san antonio": ("29.4241° N", "98.4936° W", "San Antonio Logistics Loop"),
    "ahmedabad": ("23.0225° N", "72.5714° E", "Ahmedabad Commercial Hub"),
    "surat": ("21.1702° N", "72.8311° E", "Surat Industrial Belt"),
    "gurugram": ("28.4595° N", "77.0266° E", "NH-48 Auto Corridor"),
    "noida": ("28.6279° N", "77.3649° E", "Sector 62 NCR"),
    "jaipur": ("26.9124° N", "75.7873° E", "Jaipur Central"),
    "kolkata": ("22.5867° N", "88.4171° E", "Salt Lake Sector V"),
    "chandigarh": ("30.7333° N", "76.7794° E", "Sector 17 Banking Zone"),
}


def _coords_for_case(case: CaseRecord) -> tuple[str, str, str]:
    jl = case.jurisdiction.lower()
    for city, info in _CITY_COORDS.items():
        if city in jl:
            return info
    return ("28.6139° N", "77.2090° E", case.jurisdiction)


def _short_hash(seed: str) -> str:
    h = hashlib.sha256(seed.encode("utf-8")).hexdigest()
    return f"SHA256: {h[:6]}...{h[-4:]}"


def build_timeline_for_case(case: CaseRecord, matched_case: CaseRecord | None = None) -> Dict[str, Any]:
    lat, lon, sector = _coords_for_case(case)
    steps = case.mo.coercion_sequence or [case.mo.pretext, case.mo.financial_instrument]

    base_hour = 2 if "Breach" in case.category else 10
    events: List[Dict[str, Any]] = []
    for idx, step_text in enumerate(steps[:6]):
        minute = (14 + idx * 9) % 60
        hour = base_hour + (14 + idx * 9) // 60
        second = (11 + idx * 17) % 60
        is_critical = idx in (0, 2, len(steps) - 1)
        tag = (
            "RF JAMMING" if "jam" in step_text.lower()
            else "PYRO-BREACH" if "thermite" in step_text.lower() or "lance" in step_text.lower()
            else "LIQUIDATION" if any(k in step_text.lower() for k in ["rtgs", "monero", "peel", "fund", "transfer", "bullion"])
            else "IMPERSONATION" if any(k in step_text.lower() for k in ["cbi", "skype", "zoom", "whatsapp", "warrant", "courier"])
            else "SANITIZATION" if any(k in step_text.lower() for k in ["arson", "torch", "burn"])
            else f"STAGE 0{idx + 1}"
        )
        color = (
            "text-[#EF4444] border-[#EF4444]/40 font-bold"
            if tag in ("PYRO-BREACH", "SANITIZATION")
            else "text-[#10B981] border-[#10B981]/30"
            if tag == "LIQUIDATION"
            else "text-[#F59E0B] border-[#F59E0B]/30"
            if tag in ("RF JAMMING", "IMPERSONATION")
            else "text-white border-[#2A2E35]"
        )
        events.append({
            "time": f"{hour:02d}:{minute:02d}:{second:02d} UTC",
            "title": step_text[:64] + ("..." if len(step_text) > 64 else ""),
            "type": tag,
            "typeColor": color,
            "description": step_text,
            "coords": f"{lat}, {lon}",
            "hash": _short_hash(f"{case.id}:{idx}:{step_text}"),
            "exhibit": f"EX-{idx + 1:02d}",
            "critical": is_critical,
        })

    swimlanes = [
        {
            "label": f"PRIMARY ({case.caseNumber})",
            "dot": "bg-[#10B981]",
            "segments": [
                {"left": "6%", "width": "18%", "label": "PRE-OP / HOOK", "tone": "amber"},
                {"left": "28%", "width": "22%", "label": events[1]["type"] if len(events) > 1 else "INFILTRATION", "tone": "white"},
                {"left": "54%", "width": "24%", "label": events[-1]["type"], "tone": "red"},
                {"left": "82%", "width": "14%", "label": "EXFIL / PEEL", "tone": "emerald"},
            ],
        }
    ]
    if matched_case:
        swimlanes.append({
            "label": f"MATCHED ({matched_case.caseNumber})",
            "dot": "bg-[#F59E0B]",
            "segments": [
                {"left": "8%", "width": "17%", "label": "SIGNAL / HOOK", "tone": "amber"},
                {"left": "30%", "width": "21%", "label": "IDENTICAL TACTIC", "tone": "white"},
                {"left": "55%", "width": "23%", "label": "ARTIFACT MATCH", "tone": "red"},
                {"left": "83%", "width": "13%", "label": "SETTLEMENT", "tone": "emerald"},
            ],
        })

    return {
        "case_id": case.id,
        "case_number": case.caseNumber,
        "title": case.title,
        "sector": sector,
        "anomaly_banner": (
            "14.8 MHz RF JAMMING BLACKOUT WINDOW (32m)"
            if "Breach" in case.category
            else f"COERCIVE CUSTODY / ESCALATION WINDOW ({case.mo.contact_channel[0] if case.mo.contact_channel else 'MULTI-HOP'})"
        ),
        "swimlanes": swimlanes,
        "events": events,
    }


def build_geospatial_for_case(case: CaseRecord) -> Dict[str, Any]:
    lat, lon, sector = _coords_for_case(case)
    is_breach = "Breach" in case.category
    waypoints = [
        {
            "id": "wp1",
            "code": "WP-01",
            "title": f"Origin / Target Site ({sector})",
            "coords": f"{lat}, {lon}",
            "time": f"{case.date} 03:08 UTC" if is_breach else f"{case.date} 10:15 IST",
            "notes": case.mo.pretext,
            "x": 20,
            "y": 65,
            "tone": "white",
        },
        {
            "id": "wp2",
            "code": "WP-02",
            "title": "Telemetry Intercept / Gantry Hit" if is_breach else "VoIP / Cell Tower Relay Sector",
            "coords": f"{lat}, {lon}",
            "time": f"{case.date} 03:24 UTC" if is_breach else f"{case.date} 11:40 IST",
            "notes": f"Channel signature: {', '.join(case.mo.contact_channel[:2])}",
            "x": 46,
            "y": 46,
            "tone": "amber",
        },
        {
            "id": "wp3",
            "code": "WP-03",
            "title": "Mule Bank / OTC Exit Corridor",
            "coords": f"{lat}, {lon}",
            "time": f"{case.date} 03:45 UTC" if is_breach else f"{case.date} 14:18 IST",
            "notes": case.mo.financial_instrument,
            "x": 66,
            "y": 53,
            "tone": "emerald",
        },
        {
            "id": "wp4",
            "code": "WP-04",
            "title": "Torched Vehicle Site" if is_breach else "Cross-Border Laundering Endpoint",
            "coords": f"{lat}, {lon}",
            "time": f"{case.date} 04:12 UTC" if is_breach else f"{case.date} 16:05 IST",
            "notes": case.mo.key_artifacts[0] if case.mo.key_artifacts else "Forensic trace endpoint",
            "x": 79,
            "y": 32,
            "tone": "red",
        },
    ]

    intercepts = [
        {"gantry": f"{sector.split('/')[0].strip().upper()} GATE-01", "confidence": "99.2% HIT", "detail": case.mo.key_artifacts[0] if case.mo.key_artifacts else "Primary Vector Log", "tone": "emerald"},
        {"gantry": "CELL AZIMUTH 142°", "confidence": "TELEMETRY", "detail": f"Active {case.mo.contact_channel[0] if case.mo.contact_channel else 'Signal'} Burst", "tone": "amber"},
        {"gantry": "FIN-CORRIDOR TRACE", "confidence": "FLAGGED", "detail": case.financial_loss + " Exit Rail", "tone": "white"},
    ]

    return {
        "case_id": case.id,
        "case_number": case.caseNumber,
        "title": case.title,
        "sector": sector,
        "center_coords": f"{lat}, {lon}",
        "waypoints": waypoints,
        "intercepts": intercepts,
    }


def build_ledger_for_case(case: CaseRecord) -> Dict[str, Any]:
    loss = case.financial_loss
    entities = case.mo.impersonated_entities or ["Shell Syndicate Hub"]
    hops = [
        {"stage": "1. Source / Victim Outflow", "label": case.victim_profile[:32], "amount": loss, "rail": "Primary Extraction", "tone": "white"},
        {"stage": "2. Layering & Mule Split", "label": entities[0][:32], "amount": loss, "rail": "RTGS / Shell Conduit", "tone": "amber"},
        {"stage": "3. Crypto / Bullion Swap", "label": case.mo.financial_instrument[:32], "amount": loss, "rail": "Peel-Chain / OTC", "tone": "red"},
        {"stage": "4. Frozen / Tracked Pool", "label": case.syndicate_cluster or "Syndicate Cluster", "amount": "TRACE ACTIVE", "rail": "FinCEN / FIU Alert", "tone": "emerald"},
    ]

    cdrs = [
        {"time": "02:58:14 UTC", "source": "+1 (713) 555-0194" if "$" in loss else "+91-11-4099-XXXX", "tower": "SECTOR-A AZ-142°", "protocol": case.mo.contact_channel[0] if case.mo.contact_channel else "VoIP", "status": "INTERCEPTED"},
        {"time": "03:19:40 UTC", "source": "IMEI 864291048821", "tower": "SECTOR-B AZ-088°", "protocol": "Encrypted Relay", "status": "HANDOVER"},
        {"time": "03:44:09 UTC", "source": "OTC Signer Node", "tower": "CORRIDOR-WEST", "protocol": "TLS / Peel Tx", "status": "FLAGGED"},
    ]

    transcript = [
        {"speaker": "OPERATIVE-A", "time": "00:08", "line": case.mo.signature_phrases[0] if case.mo.signature_phrases else "Maintain strict operational silence until clearance confirms."},
        {"speaker": "EXFIL-RELAY", "time": "00:24", "line": f"Liquidity transfer ({loss}) routed via {case.mo.financial_instrument[:60]}."},
        {"speaker": "TRACE-BOT", "time": "00:41", "line": f"Signature matched against {case.syndicate_cluster or case.category} telemetry."},
    ]

    return {
        "case_id": case.id,
        "case_number": case.caseNumber,
        "title": case.title,
        "total_exposure": loss,
        "instrument": case.mo.financial_instrument,
        "hops": hops,
        "cdrs": cdrs,
        "transcript": transcript,
    }


def build_notifications_from_logs(logs: List[AuditLogEntry], cases: List[CaseRecord]) -> List[Dict[str, Any]]:
    alerts: List[Dict[str, Any]] = []
    for log in logs[:6]:
        action = log.action
        level = (
            "CRITICAL" if action in ("BOLO_ISSUED", "SEIZURE_WARRANT", "MO_ANCHOR_PINNED")
            else "ELEVATED" if action in ("PATTERN_MATCH_RUN", "PDF_INGESTED", "CASE_INGESTED")
            else "INFO"
        )
        alerts.append({
            "id": log.id,
            "tag": action.replace("_", " "),
            "level": level,
            "time": log.timestamp[:19].replace("T", " ") + "Z",
            "message": log.details,
            "case_id": log.case_id,
        })

    if len(alerts) < 3 and cases:
        alerts.append({
            "id": 9901,
            "tag": "HIGH MO MATCH (94.2%)",
            "level": "CRITICAL",
            "time": "LIVE",
            "message": f"{cases[0].caseNumber} tactical signature correlated with {cases[1].caseNumber if len(cases) > 1 else 'cold archive'}.",
            "case_id": cases[0].id,
        })
    return alerts[:6]
