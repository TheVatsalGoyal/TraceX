from __future__ import annotations

from typing import Any, Dict, List, Optional
import networkx as nx

from app.models.schemas import CaseRecord


def build_intelligence_graph(
    cases: List[CaseRecord],
    pinned_anchors: Optional[List[Dict[str, Any]]] = None,
    cluster_filter: Optional[str] = None,
) -> Dict[str, Any]:
    """Construct an interactive NetworkX topology graph linking cases, tactics, suspects, shells, and wallets."""
    g = nx.Graph()
    nodes_meta: Dict[str, Dict[str, Any]] = {}
    edges_out: List[Dict[str, Any]] = []

    def add_node(
        node_id: str,
        label: str,
        group: str,
        title: str,
        role: str = "",
        exposure: str = "",
        warrant: str = "",
        jurisdiction: str = "",
    ) -> None:
        if node_id not in nodes_meta:
            g.add_node(node_id, group=group)
            nodes_meta[node_id] = {
                "id": node_id,
                "label": label,
                "group": group,
                "title": title,
                "role": role,
                "exposure": exposure,
                "warrant": warrant,
                "jurisdiction": jurisdiction,
            }

    def add_edge(u: str, v: str, label: str, weight: float = 0.85) -> None:
        if u == v:
            return
        if not g.has_edge(u, v):
            g.add_edge(u, v, label=label, weight=weight)
            edges_out.append({"from": u, "to": v, "label": label, "weight": weight})

    # Core known tactical syndicate overlay nodes anchored to primary cases
    core_suspects = [
        ("suspect_klaus", "Klaus Mercer\n(The Architect)", "suspect", "Syndicate Mastermind", "Syndicate Leader", "$14.2M", "ACTIVE RED NOTICE", "DFW / Interpol"),
        ("suspect_kiril", "Kiril Voronov\n(Breach Spec)", "suspect", "Thermite & Demolition Specialist", "Thermite & Demolition", "$8.5M", "EUROPOL ARREST WARRANT", "Belgrade / Zurich"),
        ("suspect_elena", "Elena Ramos\n(Viper_9)", "suspect", "Crypto Peel-Chain Operator", "Crypto Slicing & Peel", "$4.2M", "FEDERAL MONITORING", "Austin, TX"),
        ("suspect_devon", "Devon Starks\n(Straw Buyer)", "suspect", "Commercial Fleet Procurement", "Logistics & Vehicles", "$1.1M", "PERSON OF INTEREST", "San Antonio, TX"),
        ("shell_apex", "Apex Logistics LLC\n(Texas Shell)", "shell", "Commercial Trucking Front", "Commercial Trucking Front", "$18.4M", "", "Delaware / Houston"),
        ("shell_kestrel", "Kestrel Marine Freight\n(Panama Corp)", "shell", "Offshore Maritime Front", "Offshore Container Vessel", "$12.0M", "", "Panama City"),
        ("wallet_peel", "Monero Sub-Cluster\n0x41f..89a", "wallet", "Peel-Chain Liquidation Hub", "Peel-Chain Liquidation", "$4.25M Inflow", "", "Unhosted XMR / Tron"),
    ]
    for item in core_suspects:
        add_node(*item)

    add_edge("suspect_klaus", "shell_apex", "Beneficial Owner", 0.96)
    add_edge("suspect_devon", "shell_apex", "Fleet Manager", 0.91)
    add_edge("shell_apex", "shell_kestrel", "Wire Transfer $1.8M", 0.90)
    add_edge("suspect_elena", "wallet_peel", "Signer Key", 0.95)
    add_edge("wallet_peel", "shell_kestrel", "OTC Desk Clearing", 0.89)

    filtered_cases = cases
    if cluster_filter and cluster_filter != "all":
        cf = cluster_filter.lower()
        filtered_cases = [
            c for c in cases
            if cf in (c.syndicate_cluster or "").lower()
            or cf in c.category.lower()
            or cf in c.title.lower()
        ]
    else:
        # Keep default graph readable by focusing on top 12 cross-linked cases
        filtered_cases = cases[:12]

    tactic_catalog = [
        ("tactic_thermite", "Thermite Lance\n72/28 Ba(NO3)2", "tactic", "Breach Vector Profile", "Pyro-Chemical Breach", ["thermite", "barium nitrate", "thermal torch"]),
        ("tactic_rf", "14.8 MHz RF Jammer\nLoRa Carrier Kill", "tactic", "Electronic Countermeasure", "Spectrum Suppression", ["14.8 mhz", "rf jam", "jamming", "gsm jammer"]),
        ("tactic_arson", "Mg-Phosphorus Arson\nVehicle Sanitization", "tactic", "Forensic Sanitization Protocol", "Arson Disposal", ["phosphorus", "arson", "torched", "burned"]),
        ("tactic_courier", "Courier Narcotics\nParcel Pretext", "tactic", "Shared Digital Arrest Hook", "Deception Pretext", ["mdma", "fedex", "dhl", "parcel"]),
        ("tactic_video", "Staged Police\nVideo Backdrop", "tactic", "Skype/Zoom/WhatsApp Precinct Staging", "Video Coercion", ["skype", "zoom", "whatsapp video", "backdrop"]),
        ("tactic_warrant", "Forged Supreme Court\nWarrant (PMLA)", "tactic", "Counterfeit Judicial Artifact", "Legal Coercion", ["supreme court", "warrant", "pmla"]),
        ("tactic_mule", "Layered Mule Account\nRTGS / USDT Peel", "tactic", "Illicit Financial Funnel", "Money Laundering", ["mule", "rtgs", "monero", "usdt", "bullion"]),
        ("tactic_ghost", "Ghost Vendor ERP\n& Weighbridge Fraud", "tactic", "Procurement Insider Tampering", "Corporate Embezzlement", ["ghost vendor", "gstin", "weighbridge", "sap"]),
        ("tactic_apk", "Malicious Utility\nOTP Stealer APK", "tactic", "Android Accessibility Hijack", "Screen Mirroring", ["apk", "anydesk", "9:30 pm", "otp"]),
    ]

    for case in filtered_cases:
        short_title = case.title.split(" - ")[0][:28]
        add_node(
            case.id,
            f"{case.caseNumber}\n{short_title}",
            "case",
            f"{case.title} | {case.financial_loss}",
            role=f"{case.status} ({case.category.split(':')[0]})",
            exposure=case.financial_loss,
            warrant=case.severity or "SEVERITY II",
            jurisdiction=case.jurisdiction,
        )

        text_blob = (
            f"{case.summary} {case.mo.pretext} {case.mo.financial_instrument} "
            f"{' '.join(case.mo.key_artifacts)} {' '.join(case.mo.coercion_sequence)}"
        ).lower()

        for tid, tlabel, tgroup, ttitle, trole, keywords in tactic_catalog:
            if any(kw in text_blob for kw in keywords):
                add_node(tid, tlabel, tgroup, ttitle, role=trole, exposure="Cross-Case Signature")
                add_edge(case.id, tid, "MO Signature", 0.88)

        if case.id in ("case_009", "case_010", "case_011", "case_012", "case_013"):
            add_edge("suspect_klaus", case.id, "Mastermind Link", 0.96)
        if case.id in ("case_009", "case_010", "case_011"):
            add_edge("suspect_kiril", case.id, "Breach Operator", 0.92)
        if "monero" in text_blob:
            add_edge(case.id, "wallet_peel", "Crypto Inflow", 0.89)

    add_edge("suspect_kiril", "tactic_thermite", "Chemical Match", 0.94)

    if pinned_anchors:
        for anchor in pinned_anchors:
            src = anchor.get("source_case_id")
            dst = anchor.get("anchored_case_id")
            score = round(float(anchor.get("similarity_score", 0.9)) * 100, 1)
            if src in nodes_meta and dst in nodes_meta:
                add_edge(src, dst, f"Pinned Anchor ({score}%)", 0.95)

    # Prune unconnected tactic nodes if filtered
    active_nodes = []
    for nid, meta in nodes_meta.items():
        if g.degree(nid) > 0 or nid.startswith("case_") or nid.startswith("suspect_"):
            deg = g.degree(nid)
            meta["degree"] = deg
            active_nodes.append(meta)

    centrality = nx.degree_centrality(g) if g.number_of_nodes() > 0 else {}
    top_hub_id = max(centrality, key=centrality.get) if centrality else None
    top_hub_label = nodes_meta[top_hub_id]["label"].replace("\n", " ") if top_hub_id in nodes_meta else "N/A"

    return {
        "nodes": active_nodes,
        "edges": edges_out,
        "metrics": {
            "total_nodes": len(active_nodes),
            "total_edges": len(edges_out),
            "connected_components": nx.number_connected_components(g) if g.number_of_nodes() > 0 else 0,
            "top_hub": top_hub_label,
        },
    }
