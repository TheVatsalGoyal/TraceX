from __future__ import annotations

import io
from pypdf import PdfReader


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract clean readable text from an uploaded FIR or court judgment PDF."""
    reader = PdfReader(io.BytesIO(file_bytes))
    chunks: list[str] = []
    for page in reader.pages:
        text = page.extract_text() or ""
        cleaned = " ".join(text.split())
        if cleaned:
            chunks.append(cleaned)
    return "\n\n".join(chunks).strip()
