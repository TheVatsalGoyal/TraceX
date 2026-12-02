from __future__ import annotations

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class ModusOperandi(BaseModel):
    category: str = Field(..., description="Crime pattern category")
    pretext: str = Field(..., description="False narrative or infiltration pretext")
    target_profile: str = Field(..., description="Target victim or facility profile")
    contact_channel: List[str] = Field(default_factory=list, description="Channels/vectors used")
    psychological_lever: str = Field(..., description="Psychological or tactical leverage")
    coercion_sequence: List[str] = Field(default_factory=list, description="Ordered stages of execution")
    impersonated_entities: List[str] = Field(default_factory=list, description="Impersonated agencies/identities")
    financial_instrument: str = Field(..., description="Money laundering / exfiltration instrument")
    key_artifacts: List[str] = Field(default_factory=list, description="Physical or digital forensic artifacts")
    signature_phrases: List[str] = Field(default_factory=list, description="Distinctive script language or protocol")


class CaseRecord(BaseModel):
    id: str
    caseNumber: str
    title: str
    category: str
    status: str
    date: str
    jurisdiction: str
    summary: str
    victim_profile: str
    financial_loss: str
    mo: ModusOperandi
    tags: List[str] = Field(default_factory=list)
    severity: Optional[str] = "SEVERITY II"
    syndicate_cluster: Optional[str] = None


class CreateCaseRequest(BaseModel):
    caseNumber: Optional[str] = None
    title: str
    category: Optional[str] = None
    status: str = "Under Investigation"
    date: Optional[str] = None
    jurisdiction: str = "Multi-Jurisdiction"
    summary: str
    victim_profile: str = "Unspecified Victim Profile"
    financial_loss: str = "TBD"
    tags: List[str] = Field(default_factory=list)
    mo: Optional[ModusOperandi] = None


class ExtractMORequest(BaseModel):
    narrative: str = Field(..., min_length=15)


class ModalityCard(BaseModel):
    step: int
    title: str
    badge: str
    tone: str  # 'amber' | 'neutral' | 'red' | 'emerald'
    description: str
    footer_left: Optional[str] = None
    footer_right: Optional[str] = None


class ExtractMOResponse(BaseModel):
    raw_narrative: str
    extracted_mo: ModusOperandi
    modalities: List[ModalityCard]
    confidence: float
    processing_time_ms: int
    engine: str


class MatchBreakdown(BaseModel):
    semantic: float
    tactic_overlap: float
    artifact_match: float
    entity_match: float
    financial_match: float


class MatchedSignature(BaseModel):
    type: str
    value: str
    confidence: float


class ForensicMatrixRow(BaseModel):
    dimension: str
    active_telemetry: str
    candidate_telemetry: str
    alignment: str  # 'DIRECT MATCH' | 'PARTIAL' | 'DISTINCT'


class CaseMatchResult(BaseModel):
    case_id: str
    case_number: str
    title: str
    date: str
    jurisdiction: str
    status: str
    category: str
    similarity_score: float
    breakdown: MatchBreakdown
    matched_signatures: List[MatchedSignature]
    matrix_rows: List[ForensicMatrixRow]
    summary_note: str


class MatchRequest(BaseModel):
    narrative: str = Field(..., min_length=15)
    top_k: int = Field(default=6, ge=1, le=25)
    min_threshold: float = Field(default=0.0, ge=0.0, le=1.0)


class MatchResponse(BaseModel):
    query_mo: ModusOperandi
    modalities: List[ModalityCard]
    confidence: float
    processing_time_ms: int
    total_indexed_cases: int
    matches: List[CaseMatchResult]


class GraphNode(BaseModel):
    id: str
    label: str
    group: str
    title: str
    role: Optional[str] = None
    exposure: Optional[str] = None
    warrant: Optional[str] = None
    jurisdiction: Optional[str] = None


class GraphEdge(BaseModel):
    from_node: str = Field(..., serialization_alias="from")
    to: str
    label: str
    weight: float = 1.0


class GraphResponse(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    metrics: Dict[str, Any]


class DossierCompileRequest(BaseModel):
    case_id: str
    offenses: List[str] = Field(default_factory=lambda: ["rico", "wire", "laundering"])
    linked_case_ids: List[str] = Field(default_factory=list)


class AuditLogEntry(BaseModel):
    id: Optional[int] = None
    timestamp: str
    action: str
    case_id: Optional[str] = None
    details: str
    actor: str = "SA Vance"
