from fastapi.testclient import TestClient

from app.main import app
from app.models.database import seed_if_empty


seed_if_empty()
client = TestClient(app)


def test_health_returns_25_seeded_cases():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ONLINE"
    assert data["indexed_cases"] >= 25


def test_list_and_filter_cases():
    res = client.get("/api/cases?category=Digital%20Arrest")
    assert res.status_code == 200
    cases = res.json()
    assert len(cases) >= 5
    assert all("Digital Arrest" in c["category"] for c in cases)


def test_match_heist_narrative_ranks_dallas_cold_case_high():
    narrative = (
        "5-operator tactical crew executed an armed breach of an armored depot vault. "
        "14.8 MHz RF jamming killed alarms. Thermite lance (72/28 barium nitrate and magnesium ribbon) "
        "burned the vault door. Operators wore respirators with zero verbal chatter. "
        "Getaway flatbed torched with phosphorus; proceeds moved into Monero peel-chains."
    )
    res = client.post("/api/match", json={"narrative": narrative, "top_k": 5})
    assert res.status_code == 200
    body = res.json()
    assert body["total_indexed_cases"] >= 25
    assert len(body["modalities"]) == 5
    top_ids = [m["case_id"] for m in body["matches"][:3]]
    assert "case_009" in top_ids or "case_010" in top_ids
    assert body["matches"][0]["similarity_score"] > 0.55


def test_match_digital_arrest_narrative_ranks_mumbai_and_bangalore():
    narrative = (
        "Victim received a FedEx courier call claiming a parcel with MDMA narcotics was seized. "
        "Transferred over Skype video to a fake CBI DIG in front of a police station backdrop, "
        "shown a forged Supreme Court Digital Arrest Warrant under PMLA, and coerced into wiring "
        "14 lakh via RTGS to an RBI clearance mule account."
    )
    res = client.post("/api/match", json={"narrative": narrative, "top_k": 5})
    assert res.status_code == 200
    body = res.json()
    top_ids = [m["case_id"] for m in body["matches"][:3]]
    assert "case_001" in top_ids
    assert body["query_mo"]["category"] == "Cyber Scam: Digital Arrest"


def test_graph_endpoint_returns_nodes_and_edges():
    res = client.get("/api/graph")
    assert res.status_code == 200
    data = res.json()
    assert data["metrics"]["total_nodes"] > 10
    assert data["metrics"]["total_edges"] > 10


def test_dossier_compile_pdf_and_zip_download():
    res = client.post("/api/dossier/compile", json={"case_id": "case_001", "offenses": ["rico", "wire"]})
    assert res.status_code == 200
    data = res.json()
    assert len(data["merkle_root"]) == 64

    pdf_res = client.get("/api/dossier/case_001/download?format=pdf")
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert pdf_res.content.startswith(b"%PDF-")

    zip_res = client.get("/api/dossier/case_001/archive")
    assert zip_res.status_code == 200
    assert zip_res.headers["content-type"] == "application/zip"
    assert zip_res.content.startswith(b"PK")


def test_telemetry_timeline_geospatial_ledger_and_alerts():
    tl = client.get("/api/cases/case_009/timeline")
    assert tl.status_code == 200
    assert len(tl.json()["events"]) >= 3

    geo = client.get("/api/cases/case_009/geospatial")
    assert geo.status_code == 200
    assert len(geo.json()["waypoints"]) == 4

    led = client.get("/api/cases/case_009/ledger")
    assert led.status_code == 200
    assert len(led.json()["hops"]) == 4

    bolo = client.post("/api/alerts/bolo", json={"case_id": "case_009", "target": "I-45 North"})
    assert bolo.status_code == 200
    assert bolo.json()["status"] == "BROADCAST_ACTIVE"

    notif = client.get("/api/notifications")
    assert notif.status_code == 200
    assert len(notif.json()["notifications"]) >= 1


def test_auth_login_and_me():
    login = client.post("/api/auth/login", json={"username": "AUSA R. Sterling", "role": "Senior Prosecutor"})
    assert login.status_code == 200
    token = login.json()["access_token"]

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["user"]["role"] == "Senior Prosecutor"
