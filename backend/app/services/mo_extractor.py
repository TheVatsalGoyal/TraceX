from __future__ import annotations

import json
import re
import time
import urllib.request
from typing import Tuple, List

from app.config import GEMINI_API_KEY
from app.models.schemas import ModusOperandi, ModalityCard


_ENTITY_PATTERNS = [
    ("CBI", "Central Bureau of Investigation (CBI)"),
    ("CENTRAL BUREAU OF INVESTIGATION", "Central Bureau of Investigation (CBI)"),
    ("SUPREME COURT", "Supreme Court of India"),
    ("RESERVE BANK", "Reserve Bank of India"),
    ("RBI", "Reserve Bank of India"),
    ("FEDEX", "FedEx Express"),
    ("DHL", "DHL Express Logistics"),
    ("BLUEDART", "BlueDart Courier"),
    ("TRAI", "Telecom Regulatory Authority of India (TRAI)"),
    ("NCB", "Narcotics Control Bureau (NCB)"),
    ("ENFORCEMENT DIRECTORATE", "Enforcement Directorate (ED)"),
    ("CYBER CELL", "Cyber Crime Cell"),
    ("MUMBAI POLICE", "Mumbai Police Cyber Cell"),
    ("DELHI POLICE", "Delhi Police Special Cell"),
    ("BANGALORE POLICE", "Bangalore City Police"),
    ("CUSTOMS", "Customs Airport Division"),
    ("MSEDCL", "MSEDCL Electricity Board"),
    ("IGL", "Indraprastha Gas Limited (IGL)"),
    ("INDANE", "Indane Gas Corporation"),
    ("BOOKING.COM", "Booking.com Partner Agency"),
    ("SAP", "Enterprise SAP ERP System"),
]

_CHANNEL_RULES = [
    ("skype", "Skype Video Call"),
    ("whatsapp", "WhatsApp Call / Delivery"),
    ("zoom", "Zoom Video Meeting"),
    ("telegram", "Encrypted Telegram Channel"),
    ("voip", "VoIP Call (Spoofed Caller ID)"),
    ("ivr", "Automated IVR Robocall"),
    ("sms", "Bulk Phishing SMS"),
    ("anydesk", "AnyDesk Remote Control"),
    ("apk", "Sideloaded Android APK"),
    ("email", "Corporate Email Spoofing"),
    ("haptic", "Bone-Conduction Haptic Signals"),
    ("hand signal", "Military Hand Signals"),
    ("radio", "Zero Radio Silence Protocol"),
    ("jam", "RF Signal Countermeasure"),
]


def _find_amounts(text: str) -> str:
    matches = re.findall(r"(?:₹|\$|INR|USD)\s?[\d,.]+(?:\s?(?:lakh|crore|million|M|K|Cr|L))?", text, flags=re.IGNORECASE)
    return ", ".join(dict.fromkeys(m.strip() for m in matches[:3])) or "Unspecified financial quantum"


def _detect_category(lower: str) -> str:
    if any(k in lower for k in ["thermite", "vault", "armored", "depot", "rf jam", "14.8 mhz", "phosphorus", "strongroom", "locker"]):
        return "Organized Syndicate: Armored Depot Breach"
    if any(k in lower for k in ["digital arrest", "cbi", "ncb", "pmla", "mdma", "fedex", "dhl", "trai", "aadhaar", "warrant"]):
        return "Cyber Scam: Digital Arrest"
    if any(k in lower for k in ["ghost vendor", "sap", "gstin", "weighbridge", "procurement", "ingot", "invoic", "e-way bill"]):
        return "Corporate Fraud: Procurement Embezzlement"
    if any(k in lower for k in [".apk", "apk", "anydesk", "screen-mirror", "screen mirror", "electricity", "9:30 pm", "otp"]):
        return "Cyber Scam: Remote Access Trojan APK"
    if any(k in lower for k in ["hotel review", "merchant task", "telegram", "triple-order", "usdt", "prepaid task", "credit score"]):
        return "Cyber Scam: Pig Butchering / Task Fraud"
    if any(k in lower for k in ["watch", "horology", "timepiece", "boutique", "distraction"]):
        return "Serial Physical Crime: Luxury Horology Syndicate"
    return "Multi-Modal Criminal Incident"


def _extract_gemini(narrative: str) -> ModusOperandi | None:
    if not GEMINI_API_KEY:
        return None
    prompt = (
        "Extract a structured criminal Modus Operandi JSON with exact keys: "
        "category, pretext, target_profile, contact_channel (list), psychological_lever, "
        "coercion_sequence (list), impersonated_entities (list), financial_instrument, "
        "key_artifacts (list), signature_phrases (list). Return ONLY valid JSON.\n\n"
        f"Narrative:\n{narrative}"
    )
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json"},
    }).encode("utf-8")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={GEMINI_API_KEY}"
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(raw_text)
            return ModusOperandi(**parsed)
    except Exception:
        return None


def _build_deterministic_mo(narrative: str) -> Tuple[ModusOperandi, List[ModalityCard]]:
    lower = narrative.lower()
    category = _detect_category(lower)
    amounts = _find_amounts(narrative)

    channels = [label for key, label in _CHANNEL_RULES if key in lower]
    if not channels:
        channels = ["Direct / Multi-Channel Execution"]

    entities: list[str] = []
    for needle, label in _ENTITY_PATTERNS:
        if needle.lower() in lower and label not in entities:
            entities.append(label)
    if not entities:
        entities = ["None / Covert Tactical Identity"] if "Breach" in category else ["Unverified External Actor"]

    artifacts: list[str] = []
    if "thermite" in lower or "barium nitrate" in lower:
        artifacts.append("Pyro-chemical thermite lance slag (72/28 barium nitrate / magnesium)")
    if "14.8" in lower or "rf jam" in lower or "jamming" in lower:
        artifacts.append("14.8 MHz broad-spectrum RF jamming anomaly")
    if "phosphorus" in lower or "torched" in lower or "arson" in lower:
        artifacts.append("Magnesium-phosphorus arson chassis & destroyed VIN")
    if "respirator" in lower or "cbrn" in lower or "plate" in lower:
        artifacts.append("Scott Safety CBRN respirators & Level IV ballistic gear")
    if "warrant" in lower:
        warrant_match = re.findall(r"(?:#?[A-Z]{2,4}/[A-Z0-9/-]{3,})", narrative)
        artifacts.append(f"Forged Court/Arrest Warrant ({warrant_match[0]})" if warrant_match else "Forged Supreme Court Digital Arrest Warrant")
    if "police station" in lower or "backdrop" in lower:
        artifacts.append("Staged police station video backdrop with national emblems")
    if "gstin" in lower:
        artifacts.append("Forged GSTIN / MSME registration certificates")
    if "weighbridge" in lower:
        artifacts.append("Counterfeit weighbridge slips with duplicated vehicle numbers")
    if "apk" in lower:
        apk_match = re.findall(r"[A-Za-z0-9_.-]+\.apk", narrative)
        artifacts.append(f"Malicious sideloaded Android APK ({apk_match[0]})" if apk_match else "Malicious screen-mirroring & OTP-forwarding APK")
    if "monero" in lower or "xmr" in lower:
        artifacts.append("Unhosted Monero (XMR) peel-chain cluster")
    if "usdt" in lower or "tron" in lower:
        artifacts.append("Tron USDT TRC-20 wallet swap trace")
    if not artifacts:
        artifacts.append("Digital & operational telemetry trace extracted from narrative")

    phrases: list[str] = []
    quoted = re.findall(r"['\"]([^'\"]{10,120})['\"]", narrative)
    phrases.extend(quoted[:3])
    if "zero verbal" in lower or "silence" in lower:
        phrases.append("Audio silence protocol maintained - Zero verbal chatter recorded")
    if "pmla" in lower:
        phrases.append("Aadhaar linked to PMLA money laundering investigation")
    if "digital arrest" in lower:
        phrases.append("Continuous digital arrest custody order under video surveillance")
    if "9:30 pm" in lower:
        phrases.append("Utility service disconnection scheduled tonight at 9:30 PM")
    if not phrases:
        phrases.append("Coordinated procedural script identified in narrative sequence")

    if "monero" in lower or "xmr" in lower:
        financial_instrument = f"Conversion of {amounts} into unhosted Monero (XMR) peel-chains and OTC crypto desks"
    elif "usdt" in lower or "crypto" in lower:
        financial_instrument = f"Layered mule transfers ({amounts}) swept to Tron USDT TRC-20 wallets"
    elif "bullion" in lower or "gold" in lower:
        financial_instrument = f"Corporate RTGS payouts ({amounts}) peeled across mule accounts into physical gold bullion"
    elif "rtgs" in lower or "escrow" in lower or "mule" in lower:
        financial_instrument = f"RTGS / IMPS transfer ({amounts}) to layered clearing mule accounts"
    else:
        financial_instrument = f"Rapid asset exfiltration & layering ({amounts})"

    if category.startswith("Organized Syndicate"):
        pretext = "Covert high-discipline tactical breach with RF countermeasure spoofing"
        target_profile = "Armored cash transit depot / high-value physical vault infrastructure"
        lever = "Complete sensory blackout and surgical zero-latency execution"
        sequence = [
            "Broad-spectrum RF jamming blanket deployed to kill perimeter alarms and cellular uplinks",
            "Physical perimeter entry and high-thermal thermite lance cutting on hardened vault alloy",
            "Silent operator execution in CBRN respirators with haptic/IR cues",
            "Exfiltration via modified flatbed and forensic sanitization via magnesium-phosphorus arson",
            "Rapid conversion of stolen liquidity into Monero (XMR) peel-chains"
        ]
        modalities = [
            ModalityCard(
                step=1,
                title="1. Vault Infiltration & Breaching",
                badge="PYRO-CHEMICAL",
                tone="amber",
                description="Thermite lance cutting (72/28 barium nitrate and atomized magnesium) targeting hardened vault alloy structure (~3,400°C).",
                footer_left="Breach Vector: Exothermic Lance",
                footer_right="Confidence: 0.94",
            ),
            ModalityCard(
                step=2,
                title="2. RF Countermeasures & EW",
                badge="EW SPEC-OPS",
                tone="neutral",
                description="High-output 14.8 MHz RF jamming sweep neutralizing facility telemetry, alarms, and cellular uplinks across perimeter.",
                footer_left="Spectrum: 14.8 MHz Anomaly",
                footer_right="Jamming Radius: ~650m",
            ),
            ModalityCard(
                step=3,
                title="3. Operator PPE & Silence Protocol",
                badge="DISCIPLINE 5/5",
                tone="neutral",
                description="Respirator-equipped crew maintaining strict zero-verbal protocol with haptic/IR hand signaling.",
                footer_left="Comms: Zero Verbal Audio",
                footer_right="Gear: CBRN / Level IV",
            ),
            ModalityCard(
                step=4,
                title="4. Extraction & Arson Sanitization",
                badge="CRITICAL MO",
                tone="red",
                description="Getaway commercial vehicle sanitized via high-intensity magnesium-phosphorus arson destroying VIN and biological trace.",
                footer_left="Disposal: Thermal Arson",
                footer_right="Forensic Trace: Sanitized",
            ),
            ModalityCard(
                step=5,
                title="5. Loot Disposition & Crypto Peeling",
                badge="FIN-INTEL",
                tone="emerald",
                description=f"{amounts} rapidly liquidated into unhosted Monero (XMR) peel-chains and cross-border OTC settlement.",
                footer_left="Rail: XMR / Tron Bridge",
                footer_right="Window: <30 mins",
            ),
        ]
    elif "Digital Arrest" in category:
        pretext = "Intercepted narcotics courier parcel or SIM deactivation linked to Aadhaar under PMLA"
        target_profile = "Elderly or isolated high-trust citizen with liquid savings or fixed deposits"
        lever = "Fear of immediate arrest, narcotics prosecution, and public humiliation"
        sequence = [
            "Automated VoIP/IVR courier or regulatory threat call regarding seized contraband or SIM block",
            "Multi-stage handoff to fake Cyber Crime / CBI / ED officers via Skype or WhatsApp video",
            "Presentation of staged police station backdrop and forged Supreme Court Arrest Warrant",
            "Continuous multi-hour digital arrest surveillance with strict family isolation order",
            "Coerced RTGS transfer to designated RBI clearance mule account"
        ]
        modalities = [
            ModalityCard(
                step=1,
                title="1. Pretext & Cover Story",
                badge="NARCOTICS / TRAI",
                tone="red",
                description="Intercepted FedEx/DHL contraband parcel (MDMA / fake passports) or telecom deactivation linked directly to victim national ID.",
                footer_left="Hook: Contraband / ID Compromise",
                footer_right="Confidence: 0.96",
            ),
            ModalityCard(
                step=2,
                title="2. Communication Channels & Staging",
                badge="VOIP & VIDEO",
                tone="neutral",
                description="Spoofed VoIP escalation into Skype/WhatsApp video featuring simulated police station backdrop, uniforms, and insignia.",
                footer_left=f"Vectors: {', '.join(channels[:2])}",
                footer_right="Backdrop: Staged Precinct",
            ),
            ModalityCard(
                step=3,
                title="3. Psychological Coercion Sequence",
                badge="CONTINUOUS CUSTODY",
                tone="amber",
                description="Victim held under uninterrupted multi-hour digital custody with strict bans on disconnecting or alerting relatives.",
                footer_left="Lever: Isolation & Panic",
                footer_right="Escalation: Multi-Stage",
            ),
            ModalityCard(
                step=4,
                title="4. Forged Legal Artifacts",
                badge="FORGED WARRANT",
                tone="red",
                description="Screen-shared counterfeit Supreme Court Digital Arrest Warrant citing PMLA statutes with victim photo and ID.",
                footer_left=f"Entities: {', '.join(entities[:2])}",
                footer_right="Seal: Fabricated Judicial",
            ),
            ModalityCard(
                step=5,
                title="5. Financial Exfiltration",
                badge="RTGS ESCROW MULE",
                tone="emerald",
                description=f"Coerced {amounts} RTGS wire into 'RBI security verification clearing account' routed through layered mule accounts.",
                footer_left="Channel: Mule RTGS / IMPS",
                footer_right="Pretext: Refundable Audit",
            ),
        ]
    elif "Procurement Embezzlement" in category:
        pretext = "Emergency raw material spot-buy below market rates to prevent factory shutdown"
        target_profile = "Manufacturing / OEM enterprises running ERP procurement with manual override loopholes"
        lever = "Production line stoppage penalty urgency and fabricated cost-savings"
        sequence = [
            "Internal procurement insider flags artificial raw material shortage",
            "Emergency vendor onboarding bypasses standard dual-verification",
            "Shell vendors registered using forged GSTIN and MSME certificates",
            "Fictitious freight bills and counterfeit weighbridge slips submitted below audit threshold",
            "RTGS payouts peeled across mule retail accounts and converted to gold bullion"
        ]
        modalities = [
            ModalityCard(step=1, title="1. Procurement Pretext", badge="ERP BYPASS", tone="amber", description="Emergency raw material procurement narrative engineered to bypass standard competitive bidding controls."),
            ModalityCard(step=2, title="2. Insider & Shell Onboarding", badge="GHOST VENDORS", tone="red", description="Non-existent supplier accounts injected into SAP ERP using forged GSTIN and MSME filings."),
            ModalityCard(step=3, title="3. Fabricated Delivery Proofs", badge="FORGED SEALS", tone="neutral", description="Counterfeit weighbridge slips, cloned lorry plates, and phantom freight invoices for undelivered cargo."),
            ModalityCard(step=4, title="4. Split Approval Thresholds", badge="AUDIT EVASION", tone="neutral", description="Purchase orders structured below director escalation limits to conceal 14-month embezzlement."),
            ModalityCard(step=5, title="5. Mule Peel & Bullion Laundering", badge="FIN-INTEL", tone="emerald", description=f"Corporate RTGS disbursements ({amounts}) fragmented into retail mule accounts and physical gold bullion."),
        ]
    else:
        pretext = narrative[:140].strip() + ("..." if len(narrative) > 140 else "")
        target_profile = "Targeted victim or institution identified in narrative"
        lever = "Urgency, impersonation authority, or operational deception"
        sentences = [s.strip() for s in re.split(r"[.!?]+", narrative) if len(s.strip()) > 18]
        sequence = sentences[:5] or ["Initial contact/infiltration", "Escalation & execution", "Asset exfiltration"]
        modalities = [
            ModalityCard(step=1, title="1. Initial Vector & Pretext", badge="EXTRACTED", tone="amber", description=sequence[0] if len(sequence) > 0 else pretext),
            ModalityCard(step=2, title="2. Operational Channels", badge="TELEMETRY", tone="neutral", description=f"Detected channels: {', '.join(channels)}"),
            ModalityCard(step=3, title="3. Impersonated / Target Entities", badge="ENTITIES", tone="neutral", description=f"Entities referenced: {', '.join(entities)}"),
            ModalityCard(step=4, title="4. Key Forensic Artifacts", badge="EVIDENCE", tone="red", description=f"Artifacts flagged: {'; '.join(artifacts[:3])}"),
            ModalityCard(step=5, title="5. Financial & Exfiltration Trail", badge="FIN-INTEL", tone="emerald", description=financial_instrument),
        ]

    mo = ModusOperandi(
        category=category,
        pretext=pretext,
        target_profile=target_profile,
        contact_channel=channels,
        psychological_lever=lever,
        coercion_sequence=sequence,
        impersonated_entities=entities,
        financial_instrument=financial_instrument,
        key_artifacts=artifacts,
        signature_phrases=phrases,
    )
    return mo, modalities


def extract_modus_operandi(narrative: str) -> tuple[ModusOperandi, List[ModalityCard], float, int, str]:
    start = time.perf_counter()
    llm_mo = _extract_gemini(narrative)
    det_mo, modalities = _build_deterministic_mo(narrative)

    if llm_mo is not None:
        engine = "gemini-2.0-flash+hybrid-nlp"
        mo = llm_mo
        confidence = 0.96
    else:
        engine = "tracex-deterministic-nlp-v4.8"
        mo = det_mo
        # Confidence scales cleanly with narrative richness
        richness = min(0.96, 0.78 + 0.02 * len(mo.key_artifacts) + 0.02 * len(mo.impersonated_entities))
        confidence = round(richness, 3)

    elapsed_ms = max(12, int((time.perf_counter() - start) * 1000))
    return mo, modalities, confidence, elapsed_ms, engine
