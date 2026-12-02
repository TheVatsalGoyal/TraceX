from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import time
from typing import Dict, Optional

_AUTH_SECRET = os.getenv("TRACEX_AUTH_SECRET", "tracex-dev-signing-key-f1p5-2026").encode("utf-8")

ROLES: Dict[str, Dict[str, object]] = {
    "Special Agent": {
        "name": "SA D. Vance",
        "unit": "Cyber Taskforce",
        "clearance": "TS // SCI",
        "permissions": ["read", "match", "ingest", "bolo", "seizure", "dossier"],
    },
    "Forensic Analyst": {
        "name": "FA M. Kapoor",
        "unit": "MO Behavioral Lab",
        "clearance": "SECRET // FED",
        "permissions": ["read", "match", "ingest", "dossier"],
    },
    "Senior Prosecutor": {
        "name": "AUSA R. Sterling",
        "unit": "DOJ Organized Crime",
        "clearance": "COURT OFFICER",
        "permissions": ["read", "dossier", "seizure"],
    },
}


def issue_token(username: str, role: str) -> Dict[str, object]:
    profile = ROLES.get(role, ROLES["Special Agent"])
    payload = {
        "sub": username or str(profile["name"]),
        "role": role if role in ROLES else "Special Agent",
        "unit": profile["unit"],
        "clearance": profile["clearance"],
        "permissions": profile["permissions"],
        "iat": int(time.time()),
    }
    raw = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    sig = hmac.new(_AUTH_SECRET, b64.encode("ascii"), hashlib.sha256).hexdigest()
    return {
        "access_token": f"{b64}.{sig}",
        "token_type": "bearer",
        "user": payload,
    }


def verify_token(token: Optional[str]) -> Dict[str, object]:
    if not token or "." not in token:
        return issue_token("SA D. Vance", "Special Agent")["user"]  # default demo session
    b64, sig = token.split(".", 1)
    expected = hmac.new(_AUTH_SECRET, b64.encode("ascii"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return issue_token("SA D. Vance", "Special Agent")["user"]
    padded = b64 + "=" * (-len(b64) % 4)
    return json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))
